-- =====================================================
-- Skema PostgreSQL v2: Penjualan & Inventori (FEFO)
-- Sumber kebenaran stok = inventory_batches.
-- products.stock adalah cache yang hanya diubah oleh trigger batch.
-- Script ini TIDAK menghapus apa pun. Untuk database latihan kosong:
--   DROP SCHEMA public CASCADE; CREATE SCHEMA public;
-- Jalankan: psql -U postgres -d nama_db -f schema_v2.sql
-- =====================================================

BEGIN;

-- ---------- Tabel ----------
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'employee'
                  CHECK (role IN ('owner', 'employee')),
    shift         VARCHAR(30),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,   -- nonaktifkan, jangan hapus
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE products (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sku             VARCHAR(50)   NOT NULL UNIQUE,
    name            VARCHAR(150)  NOT NULL,
    brand           VARCHAR(100),                          -- merek (dari dataset)
    category_id     BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    unit            VARCHAR(30)   NOT NULL DEFAULT 'pcs',  -- satuan jual (bungkus, pack, botol, ...)
    movement        VARCHAR(10)   NOT NULL DEFAULT 'Fast'  -- Fast/Medium/Slow (slot Data Science)
                    CONSTRAINT chk_products_movement
                    CHECK (movement IN ('Fast', 'Medium', 'Slow')),
    movement_status VARCHAR(30)   NOT NULL DEFAULT 'Aktif', -- 'Aktif' / 'Tidak Bergerak'
    external_id     VARCHAR(50),                           -- id_produk asli dataset (mis. P001)
    price           NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    min_stock       INT           NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
    stock           INT           NOT NULL DEFAULT 0 CHECK (stock >= 0), -- cache, jangan diubah manual
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,   -- nonaktifkan, jangan hapus
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_products_category ON products(category_id);

CREATE TABLE sales (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code              VARCHAR(50)   NOT NULL UNIQUE,
    user_id           BIGINT        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    payment_method    VARCHAR(20)   NOT NULL DEFAULT 'cash'
                      CHECK (payment_method IN ('cash', 'transfer', 'qris', 'card', 'unknown')),
    payment_reference VARCHAR(100),
    external_id       VARCHAR(50),                          -- id_transaksi asli dataset (mis. DUM-TRX00001)
    external_reference VARCHAR(50),                         -- id_detail_penjualan / id_pergerakan_stok asli
    total             NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sales_user       ON sales(user_id);
CREATE INDEX idx_sales_created_at ON sales(created_at);

CREATE TABLE sale_items (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sale_id      BIGINT        NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
    product_id   BIGINT        NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    product_name VARCHAR(150)  NOT NULL,                          -- snapshot
    unit_price   NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),  -- snapshot
    qty          INT           NOT NULL CHECK (qty > 0),
    subtotal     NUMERIC(14,2) NOT NULL,
    CHECK (subtotal = unit_price * qty),
    UNIQUE (sale_id, product_id)                                  -- satu baris per produk
);
CREATE INDEX idx_sale_items_product ON sale_items(product_id);

CREATE TABLE stock_receipts (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    entry_date     DATE        NOT NULL DEFAULT CURRENT_DATE,
    invoice_number VARCHAR(100),
    note           TEXT,
    user_id        BIGINT      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_stock_receipts_user ON stock_receipts(user_id);

CREATE TABLE stock_receipt_items (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    receipt_id  BIGINT NOT NULL REFERENCES stock_receipts(id) ON DELETE RESTRICT,
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    qty         INT    NOT NULL CHECK (qty > 0),
    unit_cost   NUMERIC(12,2),                               -- harga beli satuan (dari dataset)
    expiry_date DATE   NOT NULL,                             -- wajib
    external_id VARCHAR(50)                                  -- id_barang_masuk asli dataset (mis. DUM-BM0001)
);
CREATE INDEX idx_receipt_items_receipt ON stock_receipt_items(receipt_id);
CREATE INDEX idx_receipt_items_product ON stock_receipt_items(product_id);

CREATE TABLE inventory_batches (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id      BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    receipt_item_id BIGINT UNIQUE REFERENCES stock_receipt_items(id) ON DELETE RESTRICT, -- NULL untuk batch hasil penyesuaian
    qty_received    INT    NOT NULL CHECK (qty_received > 0),
    qty_remaining   INT    NOT NULL CHECK (qty_remaining >= 0),
    expiry_date     DATE   NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (qty_remaining <= qty_received)
);
CREATE INDEX idx_batches_fefo
    ON inventory_batches(product_id, expiry_date)
    WHERE qty_remaining > 0;

CREATE TABLE stock_adjustments (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id     BIGINT       NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    user_id        BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    previous_stock INT          NOT NULL CHECK (previous_stock >= 0),
    new_stock      INT          NOT NULL CHECK (new_stock >= 0),
    delta          INT GENERATED ALWAYS AS (new_stock - previous_stock) STORED,
    reason         VARCHAR(100) NOT NULL,
    note           TEXT,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_adjustments_product ON stock_adjustments(product_id);
CREATE INDEX idx_adjustments_user    ON stock_adjustments(user_id);

CREATE TABLE stock_movements (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id     BIGINT      NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    batch_id       BIGINT      REFERENCES inventory_batches(id) ON DELETE RESTRICT,
    user_id        BIGINT      REFERENCES users(id) ON DELETE RESTRICT,
    movement_type  VARCHAR(20) NOT NULL
                   CHECK (movement_type IN ('in', 'sale', 'adjustment')),
    qty_change     INT         NOT NULL CHECK (qty_change <> 0),
    reference_type VARCHAR(30),   -- stock_receipt | sale | stock_adjustment
    reference_id   BIGINT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_movements_product ON stock_movements(product_id);
CREATE INDEX idx_movements_batch   ON stock_movements(batch_id);
CREATE INDEX idx_movements_ref     ON stock_movements(reference_type, reference_id);

-- ---------- Trigger: updated_at ----------
CREATE FUNCTION fn_set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END $$;

CREATE TRIGGER trg_products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ---------- Trigger: products.stock hanya berubah lewat batch ----------
-- Update dari trigger batch berjalan di kedalaman trigger >= 2,
-- sedangkan UPDATE langsung ke products berada di kedalaman 1 dan ditolak.
CREATE FUNCTION fn_guard_product_stock() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.stock <> 0 THEN
            RAISE EXCEPTION 'Stok awal produk harus 0; tambahkan stok lewat barang masuk';
        END IF;
    ELSIF NEW.stock IS DISTINCT FROM OLD.stock AND pg_trigger_depth() < 2 THEN
        RAISE EXCEPTION 'products.stock tidak boleh diubah langsung; gunakan barang masuk, penjualan, atau fn_adjust_stock';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER trg_products_guard_stock
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION fn_guard_product_stock();

-- ---------- Trigger: sinkron products.stock dari inventory_batches ----------
CREATE FUNCTION fn_sync_product_stock() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE products SET stock = stock + NEW.qty_remaining WHERE id = NEW.product_id;
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.product_id <> OLD.product_id THEN
            UPDATE products SET stock = stock - OLD.qty_remaining WHERE id = OLD.product_id;
            UPDATE products SET stock = stock + NEW.qty_remaining WHERE id = NEW.product_id;
        ELSIF NEW.qty_remaining <> OLD.qty_remaining THEN
            UPDATE products SET stock = stock + (NEW.qty_remaining - OLD.qty_remaining)
            WHERE id = NEW.product_id;
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE products SET stock = stock - OLD.qty_remaining WHERE id = OLD.product_id;
    END IF;
    RETURN NULL;
END $$;

CREATE TRIGGER trg_batches_sync_stock
AFTER INSERT OR UPDATE OR DELETE ON inventory_batches
FOR EACH ROW EXECUTE FUNCTION fn_sync_product_stock();

-- ---------- Trigger: barang masuk -> batch + movement ---------
CREATE FUNCTION fn_receipt_item_to_batch() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_batch_id BIGINT;
    v_user_id  BIGINT;
BEGIN
    SELECT user_id INTO v_user_id FROM stock_receipts WHERE id = NEW.receipt_id;

    INSERT INTO inventory_batches (product_id, receipt_item_id, qty_received, qty_remaining, expiry_date)
    VALUES (NEW.product_id, NEW.id, NEW.qty, NEW.qty, NEW.expiry_date)
    RETURNING id INTO v_batch_id;

    INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id)
    VALUES (NEW.product_id, v_batch_id, v_user_id, 'in', NEW.qty, 'stock_receipt', NEW.receipt_id);

    RETURN NEW;
END $$;

CREATE TRIGGER trg_receipt_item_to_batch
AFTER INSERT ON stock_receipt_items
FOR EACH ROW EXECUTE FUNCTION fn_receipt_item_to_batch();

-- ---------- Fungsi internal: ambil stok FEFO untuk penjualan ----------
-- Dipanggil oleh fn_create_sale setelah baris produk dikunci.
CREATE FUNCTION fn_take_stock_fefo(
    p_product_id BIGINT,
    p_qty        INT,
    p_user_id    BIGINT,
    p_sale_id    BIGINT
) RETURNS VOID
LANGUAGE plpgsql AS $$
DECLARE
    v_remaining INT := p_qty;
    v_take      INT;
    v_batch     RECORD;
BEGIN
    FOR v_batch IN
        SELECT id, qty_remaining
        FROM inventory_batches
        WHERE product_id = p_product_id
          AND qty_remaining > 0
          AND expiry_date >= CURRENT_DATE
        ORDER BY expiry_date ASC, id ASC
        FOR UPDATE
    LOOP
        EXIT WHEN v_remaining = 0;
        v_take := LEAST(v_batch.qty_remaining, v_remaining);

        UPDATE inventory_batches SET qty_remaining = qty_remaining - v_take WHERE id = v_batch.id;

        INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id)
        VALUES (p_product_id, v_batch.id, p_user_id, 'sale', -v_take, 'sale', p_sale_id);

        v_remaining := v_remaining - v_take;
    END LOOP;

    IF v_remaining > 0 THEN
        RAISE EXCEPTION 'Stok produk % tidak cukup (kurang % unit)', p_product_id, v_remaining;
    END IF;
END $$;

-- ---------- Fungsi: buat penjualan (atomik) ----------
-- p_items contoh: '[{"product_id":1,"qty":2},{"product_id":1,"qty":1},{"product_id":3,"qty":5}]'
-- Kuantitas produk yang sama digabung, baris produk dikunci berurutan (anti-deadlock),
-- nama dan harga diambil dari database, bukan dari klien.
CREATE FUNCTION fn_create_sale(
    p_code              VARCHAR,
    p_user_id           BIGINT,
    p_payment_method    VARCHAR,
    p_payment_reference VARCHAR,
    p_items             JSONB
) RETURNS BIGINT
LANGUAGE plpgsql AS $$
DECLARE
    v_sale_id  BIGINT;
    v_line     RECORD;
    v_total    NUMERIC(14,2) := 0;
    v_subtotal NUMERIC(14,2);
    v_expected INT;
    v_found    INT := 0;
BEGIN
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Item penjualan kosong';
    END IF;

    IF EXISTS (
        SELECT 1 FROM jsonb_array_elements(p_items) AS i
        WHERE i->>'product_id' IS NULL OR i->>'qty' IS NULL OR (i->>'qty')::INT <= 0
    ) THEN
        RAISE EXCEPTION 'Setiap item wajib punya product_id dan qty > 0';
    END IF;

    SELECT COUNT(DISTINCT (i->>'product_id')::BIGINT) INTO v_expected
    FROM jsonb_array_elements(p_items) AS i;

    INSERT INTO sales (code, user_id, payment_method, payment_reference, total)
    VALUES (p_code, p_user_id, p_payment_method, p_payment_reference, 0)
    RETURNING id INTO v_sale_id;

    FOR v_line IN
        SELECT p.id AS product_id, p.name, p.price, p.is_active, a.qty
        FROM (
            SELECT (i->>'product_id')::BIGINT AS product_id,
                   SUM((i->>'qty')::INT)::INT AS qty
            FROM jsonb_array_elements(p_items) AS i
            GROUP BY 1
        ) a
        JOIN products p ON p.id = a.product_id
        ORDER BY p.id
        FOR UPDATE OF p
    LOOP
        v_found := v_found + 1;

        IF NOT v_line.is_active THEN
            RAISE EXCEPTION 'Produk % tidak aktif', v_line.product_id;
        END IF;

        IF v_line.qty > (SELECT stock FROM products WHERE id = v_line.product_id) THEN
            RAISE EXCEPTION 'Stok produk % tidak cukup', v_line.product_id;
        END IF;

        v_subtotal := v_line.price * v_line.qty;

        INSERT INTO sale_items (sale_id, product_id, product_name, unit_price, qty, subtotal)
        VALUES (v_sale_id, v_line.product_id, v_line.name, v_line.price, v_line.qty, v_subtotal);

        PERFORM fn_take_stock_fefo(v_line.product_id, v_line.qty, p_user_id, v_sale_id);

        v_total := v_total + v_subtotal;
    END LOOP;

    IF v_found <> v_expected THEN
        RAISE EXCEPTION 'Ada produk yang tidak ditemukan';
    END IF;

    UPDATE sales SET total = v_total WHERE id = v_sale_id;
    RETURN v_sale_id;
END $$;

-- ---------- Fungsi: penyesuaian stok (atomik, menyentuh batch) ----------
-- Jika stok baru lebih kecil: batch dikurangi dari yang paling dekat kedaluwarsa
-- (termasuk yang sudah kedaluwarsa). Jika lebih besar: dibuat batch baru,
-- sehingga p_expiry_date wajib diisi.
CREATE FUNCTION fn_adjust_stock(
    p_product_id  BIGINT,
    p_new_stock   INT,
    p_user_id     BIGINT,
    p_reason      VARCHAR,
    p_note        TEXT DEFAULT NULL,
    p_expiry_date DATE DEFAULT NULL
) RETURNS BIGINT
LANGUAGE plpgsql AS $$
DECLARE
    v_prev      INT;
    v_delta     INT;
    v_adj_id    BIGINT;
    v_batch_id  BIGINT;
    v_remaining INT;
    v_take      INT;
    v_batch     RECORD;
BEGIN
    IF p_new_stock < 0 THEN
        RAISE EXCEPTION 'Stok baru tidak boleh negatif';
    END IF;

    SELECT stock INTO v_prev FROM products WHERE id = p_product_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Produk % tidak ditemukan', p_product_id;
    END IF;

    v_delta := p_new_stock - v_prev;
    IF v_delta = 0 THEN
        RAISE EXCEPTION 'Stok baru sama dengan stok saat ini';
    END IF;

    INSERT INTO stock_adjustments (product_id, user_id, previous_stock, new_stock, reason, note)
    VALUES (p_product_id, p_user_id, v_prev, p_new_stock, p_reason, p_note)
    RETURNING id INTO v_adj_id;

    IF v_delta > 0 THEN
        IF p_expiry_date IS NULL THEN
            RAISE EXCEPTION 'Tanggal kedaluwarsa wajib diisi saat menambah stok';
        END IF;

        INSERT INTO inventory_batches (product_id, qty_received, qty_remaining, expiry_date)
        VALUES (p_product_id, v_delta, v_delta, p_expiry_date)
        RETURNING id INTO v_batch_id;

        INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id)
        VALUES (p_product_id, v_batch_id, p_user_id, 'adjustment', v_delta, 'stock_adjustment', v_adj_id);
    ELSE
        v_remaining := -v_delta;

        FOR v_batch IN
            SELECT id, qty_remaining
            FROM inventory_batches
            WHERE product_id = p_product_id AND qty_remaining > 0
            ORDER BY expiry_date ASC, id ASC
            FOR UPDATE
        LOOP
            EXIT WHEN v_remaining = 0;
            v_take := LEAST(v_batch.qty_remaining, v_remaining);

            UPDATE inventory_batches SET qty_remaining = qty_remaining - v_take WHERE id = v_batch.id;

            INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id)
            VALUES (p_product_id, v_batch.id, p_user_id, 'adjustment', -v_take, 'stock_adjustment', v_adj_id);

            v_remaining := v_remaining - v_take;
        END LOOP;

        IF v_remaining > 0 THEN
            RAISE EXCEPTION 'Stok batch tidak mencukupi untuk penyesuaian';
        END IF;
    END IF;

    RETURN v_adj_id;
END $$;

-- ---------- Fungsi: buang satu batch (mis. kedaluwarsa atau rusak) ----------
CREATE FUNCTION fn_dispose_batch(
    p_batch_id BIGINT,
    p_user_id  BIGINT,
    p_reason   VARCHAR DEFAULT 'expired',
    p_note     TEXT DEFAULT NULL
) RETURNS BIGINT
LANGUAGE plpgsql AS $$
DECLARE
    v_product_id BIGINT;
    v_qty        INT;
    v_prev       INT;
    v_adj_id     BIGINT;
BEGIN
    SELECT product_id INTO v_product_id FROM inventory_batches WHERE id = p_batch_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Batch % tidak ditemukan', p_batch_id;
    END IF;

    -- urutan kunci sama dengan fungsi lain: produk dulu, lalu batch
    SELECT stock INTO v_prev FROM products WHERE id = v_product_id FOR UPDATE;
    SELECT qty_remaining INTO v_qty FROM inventory_batches WHERE id = p_batch_id FOR UPDATE;

    IF v_qty = 0 THEN
        RAISE EXCEPTION 'Batch % sudah kosong', p_batch_id;
    END IF;

    INSERT INTO stock_adjustments (product_id, user_id, previous_stock, new_stock, reason, note)
    VALUES (v_product_id, p_user_id, v_prev, v_prev - v_qty, p_reason, p_note)
    RETURNING id INTO v_adj_id;

    UPDATE inventory_batches SET qty_remaining = 0 WHERE id = p_batch_id;

    INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id)
    VALUES (v_product_id, p_batch_id, p_user_id, 'adjustment', -v_qty, 'stock_adjustment', v_adj_id);

    RETURN v_adj_id;
END $$;

-- ---------- View ----------
CREATE VIEW v_product_stock AS
SELECT p.id, p.sku, p.name, p.min_stock,
       COALESCE(SUM(b.qty_remaining), 0)::INT AS stock_from_batches,
       p.stock                                AS stock_cached,
       (p.stock <= p.min_stock)               AS is_low_stock
FROM products p
LEFT JOIN inventory_batches b ON b.product_id = p.id AND b.qty_remaining > 0
GROUP BY p.id;

CREATE VIEW v_expiring_batches AS
SELECT b.id AS batch_id, p.sku, p.name, b.qty_remaining, b.expiry_date,
       (b.expiry_date - CURRENT_DATE) AS days_left
FROM inventory_batches b
JOIN products p ON p.id = b.product_id
WHERE b.qty_remaining > 0
ORDER BY b.expiry_date;

COMMIT;

-- =====================================================
-- Contoh penggunaan (hapus komentar untuk mencoba)
-- =====================================================
-- INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@toko.com', 'hash_bcrypt', 'owner');
-- INSERT INTO categories (name) VALUES ('Minuman');
-- INSERT INTO products (sku, name, category_id, price, min_stock) VALUES ('MNM-001', 'Air Mineral 600ml', 1, 4000, 10);
--
-- -- Barang masuk
-- INSERT INTO stock_receipts (invoice_number, user_id) VALUES ('INV-001', 1);
-- INSERT INTO stock_receipt_items (receipt_id, product_id, qty, expiry_date) VALUES (1, 1, 50, '2027-06-30');
--
-- -- Penjualan (produk sama di dua baris otomatis digabung)
-- SELECT fn_create_sale('TRX-0001', 1, 'cash', NULL,
--   '[{"product_id":1,"qty":2},{"product_id":1,"qty":1}]'::jsonb);
--
-- -- Penyesuaian: stok dikoreksi ke 40 (mengurangi batch)
-- SELECT fn_adjust_stock(1, 40, 1, 'stock_opname', 'Hitung ulang gudang');
--
-- -- Buang batch kedaluwarsa
-- SELECT fn_dispose_batch(1, 1, 'expired', 'Kedaluwarsa');
