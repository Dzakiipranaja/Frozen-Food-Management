/**
 * Seed database "toko" dengan data demo Sindoe 135 yang cocok dengan frontend.
 *
 * Cara pakai:
 *   cd server
 *   npm run db:seed
 *
 * Aman dijalankan ulang: hanya mem-proses apabila tabel masih kosong.
 * Skema SQL dijalankan terlebih dahulu (server/sql/schema_v2.sql).
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('./db');

// Akun demo — sesuai DEMO_ACCOUNTS di client/src/services/authService.js.
// Frontend login memakai field "username"; di DB field itu disimpan di kolom email
// (kolom username tidak tersedia di skema). Password di-hash bcrypt.
const ACCOUNTS = [
  {
    username: 'vivien.s',
    password: 'demo-pemilik',
    name: 'Vivien S.',
    role: 'owner',
    shift: 'Shift Pagi',
  },
  {
    username: 'rina.safitri',
    password: 'demo-pegawai',
    name: 'Rina Safitri',
    role: 'employee',
    shift: 'Shift Pagi',
  },
];

const CATEGORIES = [
  'Nugget',
  'Sosis',
  'Bakso',
  'Dimsum',
  'Kentang',
  'Seafood',
  'Snack',
  'Minuman',
  'Paket',
];

// Katalog awal 16 produk (cocok client/src/data/products.js).
// Stok awal MOSONG di tabel products (dijaga trigger), stoknya diisi lewat barang masuk (batch).
const PRODUCTS = [
  { sku: 'PRD-01', name: 'Nugget Ayam 500g', category: 'Nugget', unit: 'bungkus', movement: 'Fast', price: 38000, min_stock: 10, batches: [{ qty: 24, expiryOffset: 45 }] },
  { sku: 'PRD-02', name: 'Sosis Sapi 360g', category: 'Sosis', unit: 'bungkus', movement: 'Fast', price: 32000, min_stock: 10, batches: [{ qty: 6, expiryOffset: 55 }] },
  { sku: 'PRD-03', name: 'Bakso Sapi isi 50', category: 'Bakso', unit: 'bungkus', movement: 'Fast', price: 45000, min_stock: 8, batches: [{ qty: 18, expiryOffset: 12 }] },
  { sku: 'PRD-04', name: 'Bakso Ikan 500g', category: 'Bakso', unit: 'bungkus', movement: 'Slow', price: 28000, min_stock: 10, batches: [{ qty: 2, expiryOffset: -2 }, { qty: 28, expiryOffset: 7 }] },
  { sku: 'PRD-05', name: 'Dimsum Ayam isi 20', category: 'Dimsum', unit: 'pack', movement: 'Fast', price: 36000, min_stock: 8, batches: [{ qty: 3, expiryOffset: 80 }] },
  { sku: 'PRD-06', name: 'Kentang Goreng 1 kg', category: 'Kentang', unit: 'bungkus', movement: 'Fast', price: 42000, min_stock: 8, batches: [{ qty: 14, expiryOffset: 100 }] },
  { sku: 'PRD-07', name: 'Tempura Udang 250g', category: 'Seafood', unit: 'pack', movement: 'Slow', price: 30000, min_stock: 8, batches: [{ qty: 22, expiryOffset: 5 }] },
  { sku: 'PRD-08', name: 'Cireng Isi Ayam 500g', category: 'Snack', unit: 'bungkus', movement: 'Fast', price: 25000, min_stock: 10, batches: [] },
  { sku: 'PRD-09', name: 'Paket BBQ Hemat', category: 'Paket', unit: 'paket', movement: 'Slow', price: 85000, min_stock: 5, batches: [{ qty: 9, expiryOffset: 65 }] },
  { sku: 'PRD-10', name: 'Es Teh Susu Botol 250ml', category: 'Minuman', unit: 'botol', movement: 'Fast', price: 7000, min_stock: 12, batches: [{ qty: 36, expiryOffset: 58 }] },
  { sku: 'PRD-11', name: 'Nugget Crispy Bubble 500g', category: 'Nugget', unit: 'bungkus', movement: 'Fast', price: 41000, min_stock: 8, batches: [{ qty: 16, expiryOffset: 90 }] },
  { sku: 'PRD-12', name: 'Sosis Ayam Bakar 500g', category: 'Sosis', unit: 'bungkus', movement: 'Fast', price: 29000, min_stock: 8, batches: [{ qty: 19, expiryOffset: 75 }] },
  { sku: 'PRD-13', name: 'Gyoza Ayam isi 15', category: 'Dimsum', unit: 'pack', movement: 'Fast', price: 34000, min_stock: 8, batches: [{ qty: 5, expiryOffset: 62 }] },
  { sku: 'PRD-14', name: 'Otak-Otak Ikan 500g', category: 'Seafood', unit: 'bungkus', movement: 'Slow', price: 24000, min_stock: 8, batches: [{ qty: 15, expiryOffset: 50 }] },
  { sku: 'PRD-15', name: 'Risol Mayo isi 10', category: 'Snack', unit: 'pack', movement: 'Fast', price: 27000, min_stock: 8, batches: [{ qty: 4, expiryOffset: 40 }] },
  { sku: 'PRD-16', name: 'Susu Kurma Botol 250ml', category: 'Minuman', unit: 'botol', movement: 'Slow', price: 12000, min_stock: 10, batches: [{ qty: 20, expiryOffset: 35 }] },
];

function offsetDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

async function exists(table) {
  const { rows } = await pool.query(`SELECT 1 FROM ${table} LIMIT 1`);
  return rows.length > 0;
}

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (await exists('users')) {
      console.log('[seed] Tabel "users" sudah berisi. Lewati seeding akun.');
    } else {
      for (const acc of ACCOUNTS) {
        const password_hash = await bcrypt.hash(acc.password, 10);
        await client.query(
          `INSERT INTO users (name, email, password_hash, role, shift)
           VALUES ($1, $2, $3, $4, $5)`,
          [acc.name, acc.username, password_hash, acc.role, acc.shift],
        );
      }
      console.log(`[seed] ${ACCOUNTS.length} akun dibuat.`);
    }

    if (await exists('categories')) {
      console.log('[seed] Tabel "categories" sudah berisi. Lewati.');
    } else {
      for (const cat of CATEGORIES) {
        await client.query('INSERT INTO categories (name) VALUES ($1)', [cat]);
      }
      console.log(`[seed] ${CATEGORIES.length} kategori dibuat.`);
    }

    if (await exists('products')) {
      console.log('[seed] Tabel "products" sudah berisi. Lewati.');
    } else {
      const categoryMap = new Map();
      const { rows: catRows } = await client.query('SELECT id, name FROM categories');
      for (const row of catRows) categoryMap.set(row.name, row.id);

      for (const p of PRODUCTS) {
        await client.query(
          `INSERT INTO products (sku, name, category_id, unit, movement, price, min_stock)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [p.sku, p.name, categoryMap.get(p.category), p.unit, p.movement, p.price, p.min_stock],
        );
      }
      console.log(`[seed] ${PRODUCTS.length} produk dibuat.`);
    }

    // Isi stok awal hanya bila tabel klik barang masuk (stock_receipts) masih kosong,
    // agar batch & stok tersinkron lewat trigger FEFO yang sama dengan produksi.
    if (await exists('stock_receipts')) {
      console.log('[seed] Tabel "stock_receipts" sudah berisi. Lewati barang masuk awal.');
    } else {
      // user_id diambil dari sinkronisasi pertama (owner = vivien.s)
      const { rows: userRows } = await client.query(
        `SELECT id, email FROM users ORDER BY id LIMIT 1`,
      );
      const userId = userRows[0]?.id;
      if (!userId) throw new Error('Tidak ada user untuk mengisi barang masuk awal.');

      const { rows: prodRows } = await client.query('SELECT id, sku FROM products');
      const skuToId = new Map(prodRows.map((r) => [r.sku, r.id]));

      for (const p of PRODUCTS) {
        if (!p.batches.length) continue;
        const productId = skuToId.get(p.sku);

        for (const batch of p.batches) {
          const { rows } = await client.query(
            `INSERT INTO stock_receipts (invoice_number, note, user_id)
             VALUES ($1, $2, $3) RETURNING id`,
            [`SEED-${p.sku}`, 'Stok awal demo', userId],
          );
          const receiptId = rows[0].id;

          // Trigger trg_receipt_item_to_batch otomatis membuat batch + movement 'in'
          // dan menambah products.stock.
          await client.query(
            `INSERT INTO stock_receipt_items (receipt_id, product_id, qty, expiry_date)
             VALUES ($1, $2, $3, $4)`,
            [receiptId, productId, batch.qty, offsetDate(batch.expiryOffset)],
          );
        }
      }
      console.log('[seed] Stok awal dibuat lewat barang masuk (batch FEFO aktif).');
    }

    await client.query('COMMIT');
    console.log('[seed] Selesai.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[seed] Gagal:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
