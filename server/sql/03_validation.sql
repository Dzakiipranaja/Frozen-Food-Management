-- ============================================================================
-- 03_validation.sql  — Validasi impor dataset historis
-- Jalankan di dalam container Docker:
--   docker exec -i toko-db psql -U postgres -d toko -f /dev/stdin < 03_validation.sql
-- (psql tidak tersedia langsung di PATH Windows; gunakan docker exec seperti di atas.)
-- ============================================================================

-- 1) Jumlah baris per tabel utama (harus cocok dengan sumber CSV):
--      products              = 110
--      categories            = 13
--      stock_receipts        = 640   <- barang_masuk.csv (640)
--      stock_receipt_items   = 640
--      inventory_batches     = 640   (1 barang masuk = 1 batch)
--      sales                 = 847   <- id_transaksi unik
--      sale_items            = 1586  <- 1750 baris - 164 duplikat (trx,produk)
--      stock_adjustments     = 25    <- penyesuaian_stok.csv
SELECT '1. JUMLAH BARIS' AS cek,
  (SELECT count(*) FROM categories)  AS categories,
  (SELECT count(*) FROM products)    AS products,
  (SELECT count(*) FROM stock_receipts)  AS receipts,
  (SELECT count(*) FROM stock_receipt_items) AS receipt_items,
  (SELECT count(*) FROM inventory_batches)  AS batches,
  (SELECT count(*) FROM sales)       AS sales,
  (SELECT count(*) FROM sale_items)  AS sale_items,
  (SELECT count(*) FROM stock_adjustments)  AS adjustments;

-- 2) Rekonsiliasi stok: masuk - jual - penyesuaian = sisa stok (= 7.226)
SELECT '2. REKONSILIASI STOK' AS cek,
  COALESCE(SUM(qty_change) FILTER (WHERE movement_type='in'),0)   AS masuk,
  COALESCE(SUM(qty_change) FILTER (WHERE movement_type='sale'),0) AS terjual,
  COALESCE(SUM(qty_change) FILTER (WHERE movement_type='adjustment'),0) AS penyesuaian,
  COALESCE(SUM(qty_change),0) AS sisa
FROM stock_movements;
-- Harus: 17404 + (-10058) + (-120) = 7226, dan samadengan SUM(kolom stok products).

-- 3) Per-produk: stok kolom = jumlah qty_remaining batch (harus 0 mismatch)
SELECT '3. KONSISTENSI STOK PER PRODUK' AS cek,
  count(*) FILTER (WHERE p.stock <> COALESCE(b.batch_stok,0)) AS mismatch
FROM products p
LEFT JOIN (
  SELECT product_id, SUM(qty_remaining) AS batch_stok
  FROM inventory_batches GROUP BY product_id
) b ON b.product_id = p.id;

-- 4) Tidak boleh ada batch negatif / produk stok negatif
SELECT '4. NILAI NEGATIF' AS cek,
  (SELECT count(*) FROM inventory_batches WHERE qty_remaining < 0) AS batch_negatif,
  (SELECT count(*) FROM products WHERE stock < 0) AS stok_negatif;

-- 5) Movement & brand & movement_status terisi
SELECT '5. KUALITAS PRODUK' AS cek,
  (SELECT count(*) FROM products WHERE brand IS NULL OR brand='')  AS tanpa_brand,
  (SELECT count(*) FROM products WHERE movement NOT IN ('Fast','Medium','Slow')) AS movement_invalid,
  (SELECT count(*) FROM products WHERE movement_status='Aktif') AS produk_aktif,
  (SELECT count(*) FROM products WHERE movement_status='Tidak Bergerak') AS produk_nonaktif;

-- 6) Semua penjualan metode 'unknown' (data historis tanpa metode pembayaran)
SELECT '6. METODE PEMBAYARAN' AS cek, payment_method, count(*) AS jumlah
FROM sales GROUP BY payment_method ORDER BY payment_method;

-- 7) Akun: 2 akun demo (login) + 1 akun import
SELECT '7. AKUN' AS cek, email, role, is_active
FROM users ORDER BY id;
