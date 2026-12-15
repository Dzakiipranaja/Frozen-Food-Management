/**
 * Migrasi idempotent untuk kolom & constraint tambahan yang dipakai frontend
 * maupun proses impor dataset historis:
 *   - products.unit                : satuan jual (bungkus, pack, botol, ...)
 *   - products.movement            : Fast/Medium/Slow (slot Data Science)
 *   - products.brand               : merek produk (dari CSV produk)
 *   - products.movement_status     : 'Aktif' / 'Tidak Bergerak' (klasifikasi DS)
 *   - products.external_id         : id_produk asli di CSV (mis. P001)
 *   - stock_receipt_items.unit_cost: harga beli satuan (dari CSV barang masuk)
 *   - stock_receipt_items.external_id : id_barang_masuk asli (mis. DUM-BM0001)
 *   - sales.external_id            : id_transaksi asli di CSV (mis. DUM-TRX00001)
 *   - sales.external_reference     : id_detail_penjualan / id_pergerakan_stok
 *   - users.last_login_at / updated_at
 *
 * Cara pakai: cd server && npm run db:migrate
 * Aman dijalankan berulang (ADD COLUMN IF NOT EXISTS + DO block).
 */
require('dotenv').config();
const { pool } = require('./db');

async function migrate() {
  const client = await pool.connect();
  try {
    const statements = [
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS unit VARCHAR(30) NOT NULL DEFAULT 'pcs'`,
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS movement VARCHAR(10) NOT NULL DEFAULT 'Fast'`,
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS brand VARCHAR(100)`,
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS movement_status VARCHAR(30) NOT NULL DEFAULT 'Aktif'`,
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS external_id VARCHAR(50)`,
      `ALTER TABLE users
        ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
      `ALTER TABLE users
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
      `ALTER TABLE stock_receipt_items
        ADD COLUMN IF NOT EXISTS unit_cost NUMERIC(12,2)`,
      `ALTER TABLE stock_receipt_items
        ADD COLUMN IF NOT EXISTS external_id VARCHAR(50)`,
      `ALTER TABLE sales
        ADD COLUMN IF NOT EXISTS external_id VARCHAR(50)`,
      `ALTER TABLE sales
        ADD COLUMN IF NOT EXISTS external_reference VARCHAR(50)`,
    ];

    // ---- Constraint movement: Fast/Medium/Slow ----
    // Constraint di DB lama bernama chk_products_movement (dari migrate) atau
    // products_movement_check (inline schema). Drop keduanya lalu re-add.
    const fixMovement = `
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_movement') THEN
          ALTER TABLE products DROP CONSTRAINT chk_products_movement;
        END IF;
        IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_movement_check') THEN
          ALTER TABLE products DROP CONSTRAINT products_movement_check;
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_movement'
        ) THEN
          ALTER TABLE products ADD CONSTRAINT chk_products_movement
            CHECK (movement IN ('Fast', 'Medium', 'Slow'));
        END IF;
      END $$;
    `;

    // ---- Constraint payment_method: tambah 'unknown' ----
    const fixPayment = `
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sales_payment_method_check') THEN
          ALTER TABLE sales DROP CONSTRAINT sales_payment_method_check;
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'sales_payment_method_check'
        ) THEN
          ALTER TABLE sales ADD CONSTRAINT sales_payment_method_check
            CHECK (payment_method IN ('cash', 'transfer', 'qris', 'card', 'unknown'));
        END IF;
      END $$;
    `;

    for (const stmt of statements) {
      await client.query(stmt);
    }
    await client.query(fixMovement);
    await client.query(fixPayment);
    console.log(
      '[migrate] OK: products(unit/movement/brand/movement_status/external_id), ' +
        'stock_receipt_items(unit_cost/external_id), sales(external_id/external_reference), ' +
        'users(last_login_at/updated_at), movement Fast/Medium/Slow, payment +unknown',
    );
  } catch (err) {
    console.error('[migrate] Gagal:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
