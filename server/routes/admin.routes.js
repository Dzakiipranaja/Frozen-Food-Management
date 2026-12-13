const express = require('express');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Hanya owner yang boleh mereset katalog demo.
const CATEGORIES = ['Nugget', 'Sosis', 'Bakso', 'Dimsum', 'Kentang', 'Seafood', 'Snack', 'Minuman', 'Paket'];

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

// POST /api/v1/admin/reset-demo
// BERSIHKAN seluruh data transaksi & stok, lalu kembalikan katalog demo awal.
// Akun pengguna TIDAK dihapus agar sesi yang sedang login tetap valid.
router.post('/reset-demo', requireAuth, requireRole('owner'), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Hapus baris bergantung dulu (urutan sesuai foreign key).
    await client.query('TRUNCATE TABLE stock_movements CASCADE');
    await client.query('TRUNCATE TABLE inventory_batches CASCADE');
    await client.query('TRUNCATE TABLE stock_receipt_items CASCADE');
    await client.query('TRUNCATE TABLE stock_receipts CASCADE');
    await client.query('TRUNCATE TABLE sale_items CASCADE');
    await client.query('TRUNCATE TABLE sales CASCADE');
    await client.query('TRUNCATE TABLE stock_adjustments CASCADE');
    await client.query('TRUNCATE TABLE products CASCADE');
    await client.query('TRUNCATE TABLE categories CASCADE');

    for (const cat of CATEGORIES) {
      await client.query('INSERT INTO categories (name) VALUES ($1)', [cat]);
    }

    const catMap = new Map();
    const { rows: catRows } = await client.query('SELECT id, name FROM categories');
    for (const r of catRows) catMap.set(r.name, r.id);

    for (const p of PRODUCTS) {
      await client.query(
        `INSERT INTO products (sku, name, category_id, unit, movement, price, min_stock)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [p.sku, p.name, catMap.get(p.category), p.unit, p.movement, p.price, p.min_stock],
      );
    }

    const { rows: userRows } = await client.query('SELECT id FROM users ORDER BY id LIMIT 1');
    const userId = userRows[0].id;
    const { rows: prodRows } = await client.query('SELECT id, sku FROM products');
    const skuToId = new Map(prodRows.map((r) => [r.sku, r.id]));

    for (const p of PRODUCTS) {
      if (!p.batches?.length) continue;
      for (const batch of p.batches) {
        const { rows } = await client.query(
          `INSERT INTO stock_receipts (invoice_number, note, user_id) VALUES ($1,$2,$3) RETURNING id`,
          [`SEED-${p.sku}`, 'Stok awal demo', userId],
        );
        await client.query(
          `INSERT INTO stock_receipt_items (receipt_id, product_id, qty, expiry_date)
           VALUES ($1,$2,$3,$4)`,
          [rows[0].id, skuToId.get(p.sku), batch.qty, offsetDate(batch.expiryOffset)],
        );
      }
    }

    await client.query('COMMIT');
    return res.json({ message: 'Data demo dikembalikan ke kondisi awal.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[admin/reset-demo]', err.message);
    return res.status(500).json({ error: 'Gagal mereset data demo.' });
  } finally {
    client.release();
  }
});

module.exports = router;
