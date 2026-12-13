const express = require('express');
const { pool } = require('../db');
const { serializeStockIn } = require('../lib/serialize');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET /api/v1/stock-in
// Daftar barang masuk (receipt + item) + staff. Optional ?limit=
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 200, 500);

    const { rows } = await pool.query(
      `SELECT ri.id, ri.product_id, ri.qty, ri.expiry_date,
              r.entry_date, r.created_at, r.invoice_number, r.note,
              p.name AS product_name,
              u.id AS user_id, u.name, u.email, u.role, u.shift
       FROM stock_receipt_items ri
       JOIN stock_receipts r ON r.id = ri.receipt_id
       JOIN products p ON p.id = ri.product_id
       LEFT JOIN users u ON u.id = r.user_id
       ORDER BY r.created_at DESC
       LIMIT $1`,
      [limit],
    );

    const stockIns = rows.map((row) => {
      const userLike = row.user_id
        ? { id: row.user_id, name: row.name, email: row.email, role: row.role, shift: row.shift, is_active: true }
        : null;
      return serializeStockIn(row, userLike);
    });

    return res.json({ stockIns });
  } catch (err) {
    console.error('[stock-in GET]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil barang masuk.' });
  }
});

// POST /api/v1/stock-in
// Body: { entryDate, invoiceNumber, note, items: [{productId, qty, expiryDate}] }
// Multi-item dalam satu receipt.
router.post('/', async (req, res) => {
  const { entryDate, invoiceNumber, note, items } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Tambahkan minimal satu barang sebelum menyimpan.' });
  }

  // Validasi dasar
  for (const it of items) {
    if (!Number.isInteger(Number(it.qty)) || Number(it.qty) <= 0) {
      return res.status(400).json({ error: 'Jumlah barang harus bilangan bulat positif.' });
    }
    if (!it.expiryDate) {
      return res.status(400).json({ error: 'Tanggal kedaluwarsa wajib diisi.' });
    }
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: receiptRows } = await client.query(
      `INSERT INTO stock_receipts (entry_date, invoice_number, note, user_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, entry_date, invoice_number, note, created_at`,
      [entryDate || new Date().toISOString().slice(0, 10), invoiceNumber || null, note || null, req.user.id],
    );
    const receipt = receiptRows[0];

    const created = [];
    for (const it of items) {
      const { rows: itemRows } = await client.query(
        `INSERT INTO stock_receipt_items (receipt_id, product_id, qty, expiry_date)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [receipt.id, Number(it.productId), Number(it.qty), it.expiryDate],
      );
      created.push(itemRows[0]);
    }

    await client.query('COMMIT');

    // Ambil nama produk agar respons cocok bentuk frontend
    const { rows: nameRows } = await client.query(
      `SELECT id, name FROM products WHERE id = ANY($1)`,
      [created.map((c) => c.product_id)],
    );
    const nameMap = new Map(nameRows.map((r) => [String(r.id), r.name]));

    const userLike = {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      shift: req.user.shift,
      is_active: true,
    };

    const stockIns = created.map((item) =>
      serializeStockIn(
        {
          id: item.id,
          product_id: item.product_id,
          qty: item.qty,
          expiry_date: item.expiry_date,
          entry_date: receipt.entry_date,
          created_at: receipt.created_at,
          invoice_number: receipt.invoice_number,
          note: receipt.note,
        },
        userLike,
      ),
    );

    // Perbaiki nama produk
    stockIns.forEach((s) => {
      s.productName = nameMap.get(s.productId) ?? s.productName;
    });

    return res.status(201).json({ stockIns });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[stock-in POST]', err.message);
    return res.status(400).json({ error: err.message || 'Gagal menyimpan barang masuk.' });
  } finally {
    client.release();
  }
});

module.exports = router;
