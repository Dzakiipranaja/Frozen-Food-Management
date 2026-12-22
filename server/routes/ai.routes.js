const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { recommendRestock, generateSummary } = require('../lib/aiService');

const router = express.Router();

router.use(requireAuth);

function formatLocalDate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toDateStr(val) {
  if (!val) return null;
  if (val instanceof Date) return formatLocalDate(val);
  return String(val).slice(0, 10);
}

// Tanggal hari ini di zona waktu Asia/Jakarta (YYYY-MM-DD) agar konsisten di server UTC (Render).
function getJakartaTodayStr(offsetDays = 0) {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

// Bangun daftar "products" (kontrak ProductIn) dari database.
async function buildProductInputs() {
  const client = await pool.connect();
  try {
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

    // Rekap penjualan per hari (14 hari terakhir) dalam format string YYYY-MM-DD (Asia/Jakarta).
    const since = new Date();
    since.setDate(since.getDate() - 14);

    const { rows: daily } = await client.query(
      `
      SELECT si.product_id,
             TO_CHAR((s.created_at AT TIME ZONE 'Asia/Jakarta')::date, 'YYYY-MM-DD') AS d,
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

    const recentDateKeys = [];
    for (let i = 13; i >= 0; i--) {
      recentDateKeys.push(getJakartaTodayStr(-i));
    }

    const dailyMap = new Map(); // product_id -> Map('YYYY-MM-DD' -> qty)
    for (const row of daily) {
      if (!dailyMap.has(row.product_id)) dailyMap.set(row.product_id, new Map());
      dailyMap.get(row.product_id).set(String(row.d), Number(row.qty));
    }

    // Batch terdekat per produk: expiry_date terdekat + total expiring (<=30 hari).
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 30);
    const { rows: batches } = await client.query(
      `
      SELECT product_id,
             MIN(expiry_date) AS nearest_expiry,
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
      const dailySales = recentDateKeys.map((key) => Math.max(0, Number(dayMap.get(key) ?? 0)));
      const batch = batchByProduct.get(p.id);
      const stock = Math.max(0, Number(p.stock ?? 0));

      const hasExpiry = batch?.nearest_expiry != null && stock > 0;
      const clampedExpiringQty = hasExpiry
        ? Math.min(stock, Math.max(0, Number(batch.expiring_qty ?? 0)))
        : null;

      return {
        id: p.id,
        name: p.name,
        stock,
        daily_sales: dailySales,
        expiry_date: hasExpiry ? toDateStr(batch.nearest_expiry) : null,
        // API menolak expiring_qty jika expiry_date null atau > stock.
        ...(hasExpiry ? { expiring_qty: clampedExpiringQty } : {}),
      };
    });
  } finally {
    client.release();
  }
}

// POST /api/v1/ai/recommend-restock
// Menyusun payload dari DB, memanggil AI Service /recommend-restock, lalu mengembalikan hasil.
router.post('/recommend-restock', async (req, res) => {
  try {
    const asOfDate = getJakartaTodayStr(0);
    const products = await buildProductInputs();
    if (products.length === 0) {
      return res.status(200).json({
        as_of_date: asOfDate,
        counts: { kritis: 0, waspada: 0, aman: 0 },
        rules: {},
        items: [],
      });
    }
    const result = await recommendRestock({
      products,
      as_of_date: asOfDate,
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
      summary:
        'Belum ada item rekomendasi untuk diringkas. Angka rekomendasi di tabel tetap bisa dipakai.',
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
