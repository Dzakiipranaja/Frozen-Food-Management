const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { recommendRestock, generateSummary } = require('../lib/aiService');

const router = express.Router();

router.use(requireAuth);

// Bangun daftar "products" (kontrak ProductIn) dari database.
async function buildProductInputs() {
  const client = await pool.connect();
  try {
    // Produk aktif + unit + movement
    const { rows: products } = await client.query(`
      SELECT p.id, p.name, p.stock, p.unit, p.movement, p.min_stock,
             c.name AS category
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active IS TRUE
      ORDER BY p.id ASC
    `);
    if (products.length === 0) return [];

    const ids = products.map((p) => p.id);

    // Rekap penjualan per hari (14 hari terakhir) per produk.
    // sale_items.jumlah dijumlahkan per tanggal dari sales.created_at.
    const today = new Date();
    const since = new Date();
    since.setDate(today.getDate() - 13); // 14 hari termasuk hari ini

    const { rows: daily } = await client.query(
      `
      SELECT si.product_id,
             (s.created_at AT TIME ZONE 'Asia/Jakarta')::date AS d,
             SUM(si.qty)::int AS qty
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      WHERE s.created_at >= $1
        AND si.product_id = ANY($2)
      GROUP BY si.product_id, (s.created_at AT TIME ZONE 'Asia/Jakarta')::date
      ORDER BY si.product_id ASC, d ASC
      `,
      [since, ids],
    );

    // Map penjualan harian 14 hari terakhir.
    const recentDays = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      recentDays.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    }
    const dailyMap = new Map(); // product_id -> Map(dateStr -> qty)
    for (const row of daily) {
      if (!dailyMap.has(row.product_id)) dailyMap.set(row.product_id, new Map());
      dailyMap.get(row.product_id).set(String(row.d), row.qty);
    }

    // Batch terdekat per produk: expiry_date terdekat + total expiring (<=30 hari).
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 30);
    const { rows: batches } = await client.query(
      `
      SELECT product_id,
             MIN(expiry_date)          AS nearest_expiry,
             MIN(expiry_date)-CURRENT_DATE AS days_nearest,
             COALESCE(SUM(qty_remaining) FILTER (WHERE expiry_date <= $2), 0)::int AS expiring_qty
      FROM inventory_batches
      WHERE product_id = ANY($1) AND qty_remaining > 0
      GROUP BY product_id
      `,
      [ids, horizon],
    );
    const batchByProduct = new Map(batches.map((b) => [b.product_id, b]));

    return products.map((p) => {
      const dayMap = dailyMap.get(p.id) ?? new Map();
      const dailySales = recentDays.map((d) => {
        const key = `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate(),
        ).padStart(2, '0')}`;
        return Number(dayMap.get(key) ?? 0);
      });
      const batch = batchByProduct.get(p.id);

      const hasExpiry = batch?.nearest_expiry != null;
      return {
        id: p.id,
        name: p.name,
        stock: Number(p.stock),
        daily_sales: dailySales,
        expiry_date: hasExpiry ? toDateStr(batch.nearest_expiry) : null,
        // API menolak expiring_qty jika expiry_date null -> hanya kirim saat ada batch.
        ...(hasExpiry ? { expiring_qty: batch.expiring_qty ?? 0 } : {}),
      };
    });
  } finally {
    client.release();
  }
}

function toDateStr(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

// POST /api/v1/ai/recommend-restock
// Menyusun payload dari DB, memanggil Verceel /recommend-restock, lalu mengembalikan hasil.
router.post('/recommend-restock', async (req, res) => {
  try {
    const products = await buildProductInputs();
    if (products.length === 0) {
      return res.status(200).json({
        as_of_date: new Date().toISOString().slice(0, 10),
        counts: { kritis: 0, waspada: 0, aman: 0 },
        rules: {},
        items: [],
      });
    }
    const result = await recommendRestock({
      products,
      as_of_date: new Date().toISOString().slice(0, 10),
    });
    return res.json(result);
  } catch (err) {
    console.error('[ai recommend-restock]', err.message);
    return res
      .status(err.status || 502)
      .json({ error: err.message || 'Gagal memanggil AI Service.' });
  }
});

// POST /api/v1/ai/summary
// Body: { items: RestockItem[] | SummaryItem[], allow_fallback?: bool }
router.post('/summary', async (req, res) => {
  const { items, allow_fallback } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(200).json({
      summary: 'Belum ada item rekomendasi untuk diringkas. Angka rekomendasi di tabel tetap bisa dipakai.',
      source: 'template',
    });
  }
  try {
    const result = await generateSummary({
      items,
      allow_fallback: allow_fallback ?? true,
    });
    return res.json(result);
  } catch (err) {
    console.error('[ai summary]', err.message);
    return res
      .status(err.status || 502)
      .json({ error: err.message || 'Gagal memanggil AI Service.' });
  }
});

module.exports = router;
