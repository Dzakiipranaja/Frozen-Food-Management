const express = require('express');
const { pool } = require('../db');
const { serializeAdjustment } = require('../lib/serialize');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// POST /api/v1/stock-adjustments
// Dua mode:
//   A) Buang satu batch di Peringatan: { productId, discardBatchId, reason, note }
//   B) Koreksi stok freezer  : { productId, actualStock, reason, note }
// Mengembalikan { adjustment, product } bentuk frontend.
router.post('/', async (req, res) => {
  const { productId, actualStock, discardBatchId, reason, note } = req.body ?? {};

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let adjustment;

    if (discardBatchId) {
      const { rows } = await client.query(
        `SELECT fn_dispose_batch($1, $2, $3, $4) AS adj_id`,
        [Number(discardBatchId), req.user.id, reason || 'expired', note || null],
      );
      const adjId = rows[0].adj_id;
      const { rows: adjRows } = await client.query(
        `SELECT sa.*, p.name AS product_name
         FROM stock_adjustments sa
         LEFT JOIN products p ON p.id = sa.product_id
         WHERE sa.id = $1`,
        [adjId],
      );
      adjustment = serializeAdjustment(adjRows[0]);
    } else {
      if (actualStock === undefined || !Number.isInteger(Number(actualStock)) || Number(actualStock) < 0) {
        return res.status(400).json({ error: 'Stok di freezer harus bilangan bulat 0 atau lebih.' });
      }
      const { rows } = await client.query(
        `SELECT fn_adjust_stock($1, $2, $3, $4, $5, NULL) AS adj_id`,
        [Number(productId), Number(actualStock), req.user.id, reason || 'Selisih hitung fisik', note || null],
      );
      const adjId = rows[0].adj_id;
      const { rows: adjRows } = await client.query(
        `SELECT sa.*, p.name AS product_name
         FROM stock_adjustments sa
         LEFT JOIN products p ON p.id = sa.product_id
         WHERE sa.id = $1`,
        [adjId],
      );
      adjustment = serializeAdjustment(adjRows[0]);
    }

    if (!adjustment) {
      throw new Error('Penyesuaian tidak menghasilkan catatan.');
    }

    await client.query('COMMIT');

    // Ambil produk terbaru agar frontend bisa refresh dari DB (bukan cache).
    const { fetchProductsWithBatches } = require('../lib/catalog');
    const products = await fetchProductsWithBatches({ onlyActive: true });
    const product = products.find((p) => p.id === adjustment.productId) ?? null;

    return res.status(201).json({ adjustment, products });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[stock-adjustments POST]', err.message);
    return res.status(400).json({ error: err.message || 'Gagal melakukan penyesuaian stok.' });
  } finally {
    client.release();
  }
});

module.exports = router;
