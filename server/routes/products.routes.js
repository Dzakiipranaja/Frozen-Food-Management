const express = require('express');
const { query } = require('../db');
const { fetchProductsWithBatches } = require('../lib/catalog');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Semua route produk butuh login; menulis (POST/PATCH) khusus pemilik.
router.use(requireAuth);

// GET /api/v1/products
// Daftar produk + stok + batch aktif. Dipakai Kasir, Stok, dsb.
router.get('/', async (req, res) => {
  try {
    const products = await fetchProductsWithBatches({ onlyActive: true });
    return res.json({ products });
  } catch (err) {
    console.error('[products GET]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil produk.' });
  }
});

router.get('/all', requireRole('owner'), async (req, res) => {
  try {
    const products = await fetchProductsWithBatches({ onlyActive: false });
    return res.json({ products });
  } catch (err) {
    console.error('[products GET all]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil produk.' });
  }
});

// GET /api/v1/products/categories -> daftar kategori (untuk filter & kelola produk)
router.get('/categories', async (req, res) => {
  try {
    const { rows } = await query('SELECT id, name FROM categories ORDER BY name ASC');
    return res.json({ categories: rows });
  } catch (err) {
    console.error('[products categories]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil kategori.' });
  }
});

// POST /api/v1/products -> membuat produk baru (stok awal 0, diisi lewat barang masuk)
router.post('/', requireRole('owner'), async (req, res) => {
  const { pool } = require('../db');
  const { name, sku, category, categoryId, unit, movement, price, minStock, isActive } = req.body ?? {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Nama produk wajib diisi.' });
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    return res.status(400).json({ error: 'Harga jual harus angka 0 atau lebih.' });
  }

  try {
    // Terima kategori sebagai nama (frontend) atau id (opsional).
    let catId = categoryId ?? null;
    if (catId == null && category) {
      const catName = String(category).trim();
      const { rows } = await pool.query(
        `INSERT INTO categories (name) VALUES ($1)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`,
        [catName],
      );
      if (rows.length === 0) {
        const found = await pool.query(`SELECT id FROM categories WHERE name = $1`, [catName]);
        catId = found.rows[0]?.id ?? null;
      } else {
        catId = rows[0].id;
      }
    }

    const { rows } = await pool.query(
      `INSERT INTO products (sku, name, category_id, unit, movement, price, min_stock, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        sku?.trim() || `PRD-${Date.now().toString().slice(-6)}`,
        name.trim(),
        catId,
        unit?.trim() || 'pcs',
        movement === 'Slow' ? 'Slow' : movement === 'Medium' ? 'Medium' : 'Fast',
        Number(price),
        Number.isInteger(Number(minStock)) ? Number(minStock) : 0,
        isActive === undefined ? true : Boolean(isActive),
      ],
    );
    return res.status(201).json({ product: rows[0] });
  } catch (err) {
    console.error('[products POST]', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'SKU sudah dipakai produk lain.' });
    }
    return res.status(500).json({ error: 'Gagal menyimpan produk.' });
  }
});

// PUT /api/v1/products/:id -> perbarui produk (kelola produk)
router.put('/:id', requireRole('owner'), async (req, res) => {
  const { pool } = require('../db');
  const id = req.params.id;
  const { name, category, unit, movement, price, minStock, isActive } = req.body ?? {};

  try {
    const { rows: cur } = await pool.query(`SELECT * FROM products WHERE id = $1`, [id]);
    const existing = cur[0];
    if (!existing) return res.status(404).json({ error: 'Produk tidak ditemukan.' });

    if (name !== undefined && (!name || !String(name).trim())) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    if (price !== undefined && (Number.isNaN(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({ error: 'Harga jual harus angka 0 atau lebih.' });
    }

    let catId = existing.category_id;
    if (category) {
      const catName = String(category).trim();
      const ins = await pool.query(
        `INSERT INTO categories (name) VALUES ($1)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`,
        [catName],
      );
      if (ins.rows.length === 0) {
        const found = await pool.query(`SELECT id FROM categories WHERE name = $1`, [catName]);
        catId = found.rows[0]?.id ?? null;
      } else {
        catId = ins.rows[0].id;
      }
    }

    const { rows } = await pool.query(
      `UPDATE products
          SET name = COALESCE($1, name),
              category_id = $2,
              unit = COALESCE($3, unit),
              movement = COALESCE($4, movement),
              price = COALESCE($5, price),
              min_stock = COALESCE($6, min_stock),
              is_active = COALESCE($7, is_active),
              updated_at = NOW()
        WHERE id = $8
        RETURNING *`,
      [
        name !== undefined ? String(name).trim() : null,
        catId,
        unit !== undefined ? String(unit).trim() : null,
        movement === 'Slow' || movement === 'Fast' || movement === 'Medium' ? movement : null,
        price !== undefined ? Number(price) : null,
        minStock !== undefined ? Number(minStock) : null,
        typeof isActive === 'boolean' ? isActive : null,
        id,
      ],
    );
    return res.json({ product: rows[0] });
  } catch (err) {
    console.error('[products PUT]', err.message);
    return res.status(500).json({ error: 'Gagal memperbarui produk.' });
  }
});

// PATCH /api/v1/products/:id/status -> aktif/nonaktifkan produk
router.patch('/:id/status', requireRole('owner'), async (req, res) => {
  const { pool } = require('../db');
  const id = req.params.id;
  const isActive = Boolean(req.body?.isActive);

  try {
    const { rows } = await pool.query(
      `UPDATE products SET is_active = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *`,
      [isActive, id],
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    return res.json({ product: rows[0] });
  } catch (err) {
    console.error('[products status]', err.message);
    return res.status(500).json({ error: 'Gagal mengubah status produk.' });
  }
});

module.exports = router;
