const express = require('express');
const { pool } = require('../db');
const { serializeSale } = require('../lib/serialize');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET /api/v1/transactions
// Daftar penjualan + item + staff. Opsional query: ?limit=50
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 200, 500);

    const { rows: saleRows } = await pool.query(
      `SELECT s.id, s.code, s.created_at, s.payment_method, s.total,
              u.id AS user_id, u.name, u.email, u.role, u.shift
       FROM sales s
       LEFT JOIN users u ON u.id = s.user_id
       ORDER BY s.created_at DESC
       LIMIT $1`,
      [limit],
    );

    if (saleRows.length === 0) return res.json({ transactions: [] });

    const saleIds = saleRows.map((r) => r.id);
    const { rows: itemRows } = await pool.query(
      `SELECT si.sale_id, si.product_id, si.product_name,
              si.unit_price, si.qty, si.subtotal
       FROM sale_items si
       WHERE si.sale_id = ANY($1)
       ORDER BY si.id ASC`,
      [saleIds],
    );

    const itemMap = new Map();
    for (const it of itemRows) {
      const key = String(it.sale_id);
      if (!itemMap.has(key)) itemMap.set(key, []);
      itemMap.get(key).push(it);
    }

    const transactions = saleRows.map((sale) => {
      const user = sale.user_id
        ? {
            id: sale.user_id,
            name: sale.name,
            email: sale.email,
            role: sale.role,
            shift: sale.shift,
          }
        : null;
      const saleLike = {
        id: sale.id,
        code: sale.code,
        created_at: sale.created_at,
        payment_method: sale.payment_method,
        total: sale.total,
      };
      const userLike = user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            shift: user.shift,
            is_active: true,
          }
        : null;
      return serializeSale(saleLike, itemMap.get(String(sale.id)) ?? [], userLike);
    });

    return res.json({ transactions });
  } catch (err) {
    console.error('[sales GET]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil transaksi.' });
  }
});

// POST /api/v1/transactions -> mencatat penjualan via fn_create_sale (atomik, FEFO)
// Body: { items: [{productId, qty}], paymentMethod: 'Tunai'|'QRIS'|'Debit' }
router.post('/', async (req, res) => {
  const { items, paymentMethod } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Keranjang masih kosong. Pilih minimal satu produk.' });
  }

  // Normalisasi metode bayar (terima label frontend maupun kode DB agar konsisten)
  const methodMap = {
    Tunai: 'cash',
    QRIS: 'qris',
    Debit: 'card',
    Transfer: 'transfer',
    cash: 'cash',
    qris: 'qris',
    card: 'card',
    transfer: 'transfer',
  };
  const payment_method = methodMap[paymentMethod] ?? 'cash';

  const payload = items.map((item) => ({
    product_id: Number(item.productId),
    qty: Number(item.qty),
  }));

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Buat kode transaksi sederhana berdasarkan urutan + tanggal.
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const { rows: cnt } = await client.query(
      `SELECT COUNT(*)::int AS n FROM sales WHERE created_at::date = CURRENT_DATE`,
    );
    const seq = String((cnt[0]?.n ?? 0) + 1).padStart(3, '0');
    const code = `TRX-${today.slice(2)}-${seq}`;

    const { rows: idRows } = await client.query(
      `SELECT fn_create_sale($1, $2, $3, NULL, $4::jsonb) AS sale_id`,
      [code, req.user.id, payment_method, JSON.stringify(payload)],
    );
    const saleId = idRows[0].sale_id;

    // Ambil hasil penjualan lengkap
    const { rows: saleRows } = await client.query(
      `SELECT s.id, s.code, s.created_at, s.payment_method, s.total,
              u.id AS user_id, u.name, u.email, u.role, u.shift
       FROM sales s
       LEFT JOIN users u ON u.id = s.user_id
       WHERE s.id = $1`,
      [saleId],
    );
    const sale = saleRows[0];

    await client.query('COMMIT');

    const { rows: itemRows } = await client.query(
      `SELECT si.sale_id, si.product_id, si.product_name, si.unit_price, si.qty, si.subtotal
       FROM sale_items si WHERE si.sale_id = $1 ORDER BY si.id ASC`,
      [saleId],
    );

    const userLike = req.user
      ? {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          shift: req.user.shift,
          is_active: true,
        }
      : null;

    const saleLike = {
      id: sale.id,
      code: sale.code,
      created_at: sale.created_at,
      payment_method: sale.payment_method,
      total: sale.total,
    };
    const transaction = serializeSale(saleLike, itemRows, userLike);

    return res.status(201).json({ transaction });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[sales POST]', err.message);
    // Pesan dari RAISE EXCEPTION terbawa sebagai err.message
    return res.status(400).json({ error: err.message || 'Gagal menyimpan transaksi.' });
  } finally {
    client.release();
  }
});

module.exports = router;
