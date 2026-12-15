/**
 * Impor dataset historis (CSV) ke dalam database 'toko'.
 *
 * Dataset terletak di ZIP `dataset_terbaru.zip` (dataset_gabungan + rekap).
 * Script membaca CSV buatan (clean, tanpa kutip), staging di memori, lalu
 * mengisi tabel utama dengan urutan foreign key yang benar, dalam SATU transaksi.
 *
 * Prinsip:
 *   - 1 barang_masuk  = 1 inventory_batch (batch dibuat otomatis oleh trigger,
 *     karena kita meng-insert stock_receipt_items dengan trigger aktif).
 *   - Penjualan & penyesuaian mengurangi batch yang DITUNJUK id_barang_masuk CSV,
 *     sehingga histori batch persis dengan dataset.
 *   - products.stock tetap dijaga oleh trigger batch (normal, depth >= 2),
 *     sehingga stok akhir otomatis = jumlah qty_remaining batch.
 *
 * Jalankan: cd server && npm run db:import   (saat Docker toko-db hidup)
 * Diperbarui oleh migrate.js (brand, movement Medium, unit_cost, external_id, dst.).
 */
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const { pool } = require('./db');

const DATA_DIR = process.env.IMPORT_DATA_DIR || '';

// ---------- Konfigurasi path CSV ----------
const CANDIDATE_DIRS = DATA_DIR
  ? [DATA_DIR]
  : [
      path.join('..', 'dataset_terbaru', 'dataset_gabungan'),
      path.join('..', '..', 'dataset_terbaru', 'terbaru', 'dataset_gabungan'),
      path.join(__dirname, 'dataset_gabungan'),
    ];

const REKAP_CANDIDATES = DATA_DIR
  ? [path.join(DATA_DIR, 'rekap_moving_3_kelas.csv')]
  : [
      path.join('..', 'dataset_terbaru', 'hasil_threshold_3_kelas', 'rekap_moving_3_kelas.csv'),
      path.join('..', '..', 'dataset_terbaru', 'terbaru', 'hasil_threshold_3_kelas', 'rekap_moving_3_kelas.csv'),
      path.join(__dirname, 'rekap_moving_3_kelas.csv'),
    ];

function findFile(candidates) {
  for (const c of candidates) {
    const abs = path.resolve(__dirname, c);
    if (fs.existsSync(abs)) return abs;
  }
  return null;
}

// ---------- Parser CSV sederhana (tidak ada kutip/koma dalam nilai) ----------
function parseCsv(filePath) {
  const text = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(',');
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = idx < vals.length ? vals[idx].trim() : '';
    });
    rows.push(obj);
  }
  return rows;
}

// Tanggal MM/DD/YYYY -> 'YYYY-MM-DD'
function parseDateUS(str) {
  if (!str) return null;
  const m = String(str).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const month = String(m[1]).padStart(2, '0');
  const day = String(m[2]).padStart(2, '0');
  return `${m[3]}-${month}-${day}`;
}

// ISO 'YYYY-MM-DD HH:MM:SS' -> Date (timezone lokal). Simpan sebagai TIMESTAMPTZ.
function parseTimestamp(str) {
  if (!str) return null;
  const m = String(str).trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(
    +m[1],
    +m[2] - 1,
    +m[3],
    +m[4],
    +m[5],
    +m[6],
  );
}

const MOVEMENT_MAP = {
  'Fast Moving': 'Fast',
  'Medium Moving': 'Medium',
  'Slow Moving': 'Slow',
};

// Akun khusus import
const IMPORT_USER = {
  name: 'Data Science',
  email: 'data.science',
  role: 'owner',
  shift: 'Shift Pagi',
};

async function main() {
  const dir = {};
  for (const name of ['produk', 'barang_masuk', 'penjualan', 'penyesuaian_stok']) {
    const f = findFile(CANDIDATE_DIRS.map((d) => path.join(d, `${name}.csv`)));
    if (!f) {
      console.error(`Tidak menemukan ${name}.csv di: ${CANDIDATE_DIRS.join(', ')}`);
      console.error('Letakkan dataset_gabungan (4 CSV) & rekap, atau atur env IMPORT_DATA_DIR.');
      process.exit(1);
    }
    dir[name] = parseCsv(f);
    console.log(`[data] ${name}.csv -> ${dir[name].length} baris (${f})`);
  }

  const rekapFile = findFile(REKAP_CANDIDATES);
  let rekap = [];
  if (rekapFile) {
    rekap = parseCsv(rekapFile);
    console.log(`[data] rekap_moving_3_kelas.csv -> ${rekap.length} baris`);
  } else {
    console.warn('[data] PERINGATAN: rekap_moving_3_kelas.csv tidak ditemukan; movement di-set Fast.');
  }
  const { produk, barang_masuk, penjualan, penyesuaian_stok } = dir;

  // Map rekap: id_produk -> { movement, status }
  const rekapMap = new Map();
  for (const r of rekap) {
    rekapMap.set(r.id_produk, {
      movement: MOVEMENT_MAP[r.kelas_persentil_3k] ?? null,
      status: r.status_pergerakan || 'Aktif',
    });
  }

  // Akun khusus import (IMPORT_USER didefinisikan di scope module)
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ---------- 0. Bersihkan data (user tidak dihapus) ----------
    await client.query(
      `TRUNCATE TABLE stock_movements, stock_adjustments, sale_items, sales,
                   inventory_batches, stock_receipt_items, stock_receipts,
                   products, categories RESTART IDENTITY CASCADE`,
    );

    // ---------- 1. Akun import (jika belum ada) ----------
    const importUser = await ensureImportUser(client);

    // ---------- 2. Categories ----------
    const categoryIds = new Map(); // name -> id
    const catSet = new Set(produk.map((p) => p.kategori).filter(Boolean));
    for (const name of catSet) {
      const r = await client.query(
        `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
        [name],
      );
      categoryIds.set(name, r.rows[0].id);
    }
    console.log(`[1] categories: ${catSet.size} dimasukkan`);

    // ---------- 3. Products ----------
    const productIdByExternal = new Map(); // id_produk (P001) -> product_id
    const productNameByExternal = new Map(); // id_produk -> nama_produk
    let insertedProducts = 0;
    for (const p of produk) {
      const meta = rekapMap.get(p.id_produk) ?? {};
      const r = await client.query(
        `INSERT INTO products
           (sku, name, brand, category_id, unit, movement, movement_status, external_id, price, min_stock, stock, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,0,0,TRUE)
         RETURNING id`,
        [
          p.id_produk,
          p.nama_produk,
          p.brand || null,
          categoryIds.get(p.kategori) ?? null,
          p.satuan_stok || 'pcs',
          meta.movement ?? 'Fast',
          meta.status ?? 'Aktif',
          p.id_produk,
          Number(p.harga_jual) || 0,
        ],
      );
      productIdByExternal.set(p.id_produk, r.rows[0].id);
      productNameByExternal.set(p.id_produk, p.nama_produk);
      insertedProducts++;
    }
    console.log(`[2] products: ${insertedProducts} dimasukkan`);

    // ---------- 4. Stock receipts + items (batch otomatis oleh trigger) ----------
    // Mapping id_barang_masuk -> inventory_batches.id
    const batchByExternal = new Map(); // id_barang_masuk -> batch_id
    let insertedReceipts = 0;

    for (const bm of barang_masuk) {
      const pid = productIdByExternal.get(bm.id_produk);
      if (!pid) throw new Error(`Barang masuk ${bm.id_barang_masuk}: id_produk ${bm.id_produk} tidak ada.`);

      const entryDate = parseDateUS(bm.tanggal_masuk);
      const expiry = parseDateUS(bm.tanggal_kedaluwarsa);
      if (!entryDate) throw new Error(`Barang masuk ${bm.id_barang_masuk}: tanggal_masuk tidak valid '${bm.tanggal_masuk}'.`);
      if (!expiry) throw new Error(`Barang masuk ${bm.id_barang_masuk}: tanggal_kedaluwarsa tidak valid '${bm.tanggal_kedaluwarsa}'.`);

      const receiptRes = await client.query(
        `INSERT INTO stock_receipts (entry_date, invoice_number, note, user_id, created_at)
         VALUES ($1,$2,$3,$4,$5) RETURNING id`,
        [entryDate, bm.id_barang_masuk, bm.jenis_penerimaan || null, importUser.id, parseTimestamp(entryDate + ' 08:00:00')],
      );
      const receiptId = receiptRes.rows[0].id;

      const itemRes = await client.query(
        `INSERT INTO stock_receipt_items (receipt_id, product_id, qty, unit_cost, expiry_date, external_id)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [receiptId, pid, Number(bm.jumlah_masuk), Number(bm.harga_beli_satuan) || null, expiry, bm.id_barang_masuk],
      );

      // Trigger membuat batch. Tarik batch milik receipt_item ini.
      const bRes = await client.query(
        `SELECT id FROM inventory_batches WHERE receipt_item_id = $1`,
        [itemRes.rows[0].id],
      );
      if (bRes.rows.length !== 1) throw new Error(`Barang masuk ${bm.id_barang_masuk}: batch tidak dibuat trigger.`);
      batchByExternal.set(bm.id_barang_masuk, bRes.rows[0].id);
      insertedReceipts++;
    }
    console.log(`[3] stock_receipts: ${insertedReceipts} / stock_receipt_items: ${insertedReceipts}`);

    // ---------- 5. Penjualan ----------
    // Gabung per id_transaksi, lalu gabung per (trx, produk), dan reduce batch sesuai id_barang_masuk.
    const salesGroup = groupBy(penjualan, 'id_transaksi');
    const saleIdByExternal = new Map(); // id_transaksi -> sale_id
    const saleCodeSet = new Set();
    let insertedSales = 0;

    for (const [trxExternal, rows] of salesGroup) {
      const t = rows[0];
      const created = parseTimestamp(t.tanggal_transaksi);
      // total = sum(product.price * qty) dari baris asli
      let total = 0;
      for (const row of rows) {
        const pid = productIdByExternal.get(row.id_produk);
        if (!pid) throw new Error(`Penjualan ${trxExternal}: id_produk ${row.id_produk} tidak ada.`);
        const price = Number(row.harga_jual_satuan) || 0;
        total += price * Number(row.jumlah_terjual);
      }

      // code unik: pakai id_transaksi CSV (sudah unik)
      const code = String(trxExternal);
      if (saleCodeSet.has(code)) throw new Error(`Kode sale duplikat: ${code}`);
      saleCodeSet.add(code);

      const saleRes = await client.query(
        `INSERT INTO sales (code, user_id, payment_method, external_id, total, created_at)
         VALUES ($1,$2,'unknown',$3,$4,$5) RETURNING id`,
        [code, importUser.id, trxExternal, total, created],
      );
      const saleId = saleRes.rows[0].id;
      saleIdByExternal.set(trxExternal, saleId);
      insertedSales++;

      // sale_items: gabung per produk
      const items = aggregateByProduct(rows);
      for (const it of items) {
        const pid = productIdByExternal.get(it.id_produk);
        const price = Number(it.harga_jual_satuan) || 0;
        const qty = it.qty;
        await client.query(
          `INSERT INTO sale_items (sale_id, product_id, product_name, unit_price, qty, subtotal)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [saleId, pid, productNameByExternal.get(it.id_produk), price, qty, price * qty],
        );
      }

      // reduce batch per baris asli + stock_movements('sale')
      for (const row of rows) {
        const batchId = batchByExternal.get(row.id_barang_masuk);
        if (!batchId) throw new Error(`Penjualan ${trxExternal}: batch ${row.id_barang_masuk} tidak ditemukan.`);
        const pid = productIdByExternal.get(row.id_produk);
        const qty = Number(row.jumlah_terjual);
        await reduceBatch(client, batchId, qty, trxExternal);
        await client.query(
          `INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id, created_at)
           VALUES ($1,$2,$3,'sale',$4,'sale',$5,$6)`,
          [pid, batchId, importUser.id, -qty, saleId, created],
        );
      }
    }
    console.log(`[4] sales: ${insertedSales} transaksi / ${penjualan.length} baris detail`);

    // ---------- 6. Penyesuaian stok (per batch) ----------
    let insertedAdjustments = 0;
    for (const adj of penyesuaian_stok) {
      const pid = productIdByExternal.get(adj.id_produk);
      if (!pid) throw new Error(`Penyesuaian ${adj.id_pergerakan_stok}: id_produk ${adj.id_produk} tidak ada.`);
      const batchId = batchByExternal.get(adj.id_barang_masuk);
      if (!batchId) throw new Error(`Penyesuaian ${adj.id_pergerakan_stok}: batch ${adj.id_barang_masuk} tidak ditemukan.`);
      const qty = Number(adj.jumlah);
      const created = parseTimestamp(adj.tanggal);

      // previous/new stock: ambil stok produk saat ini (cache sudah akurat dari batch)
      const stRes = await client.query(`SELECT stock FROM products WHERE id = $1`, [pid]);
      const previousStock = stRes.rows[0]?.stock ?? 0;
      const newStock = previousStock - qty;
      if (newStock < 0) throw new Error(`Penyesuaian ${adj.id_pergerakan_stok}: stok habis (prev=${previousStock}, qty=${qty}).`);

      const adjRes = await client.query(
        `INSERT INTO stock_adjustments (product_id, user_id, previous_stock, new_stock, reason, note, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [pid, importUser.id, previousStock, newStock, adj.jenis_pergerakan || 'adjustment', adj.keterangan || null, created],
      );
      const adjId = adjRes.rows[0].id;

      await reduceBatch(client, batchId, qty, adj.id_pergerakan_stok);
      await client.query(
        `INSERT INTO stock_movements (product_id, batch_id, user_id, movement_type, qty_change, reference_type, reference_id, created_at)
         VALUES ($1,$2,$3,'adjustment',$4,'stock_adjustment',$5,$6)`,
        [pid, batchId, importUser.id, -qty, adjId, created],
      );
      insertedAdjustments++;
    }
    console.log(`[5] stock_adjustments: ${insertedAdjustments}`);

    await client.query('COMMIT');
    console.log('=== IMPORT SELESAI (transaksi commit) ===');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('=== IMPORT GAGAL, semua dibatalkan (rollback) ===');
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

async function ensureImportUser(client) {
  const res = await client.query(`SELECT id FROM users WHERE email = $1`, [IMPORT_USER.email]);
  if (res.rows.length > 0) return { id: res.rows[0].id };
  const ins = await client.query(
    `INSERT INTO users (name, email, password_hash, role, shift)
     VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [IMPORT_USER.name, IMPORT_USER.email, '$2b$10$disabledImportUserNoLogin', IMPORT_USER.role, IMPORT_USER.shift],
  );
  return { id: ins.rows[0].id };
}

async function reduceBatch(client, batchId, qty, refLabel) {
  const r = await client.query(
    `UPDATE inventory_batches SET qty_remaining = qty_remaining - $1 WHERE id = $2 RETURNING qty_remaining`,
    [qty, batchId],
  );
  if (r.rows.length === 0) throw new Error(`${refLabel}: batch ${batchId} tidak ditemukan.`);
  if (r.rows[0].qty_remaining < 0) {
    throw new Error(`${refLabel}: batch ${batchId} menjadi negatif (${r.rows[0].qty_remaining}). Cek data.`);
  }
}

function groupBy(rows, key) {
  const map = new Map();
  for (const row of rows) {
    const k = row[key];
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(row);
  }
  return map;
}

function aggregateByProduct(rows) {
  const map = new Map();
  for (const row of rows) {
    const k = row.id_produk;
    if (!map.has(k)) {
      map.set(k, { ...row, qty: Number(row.jumlah_terjual) });
    } else {
      map.get(k).qty += Number(row.jumlah_terjual);
    }
  }
  return Array.from(map.values());
}

main();
