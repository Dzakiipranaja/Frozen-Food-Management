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
  const { name, sku, categoryId, unit, price, minStock, isActive } = req.body ?? {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Nama produk wajib diisi.' });
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    return res.status(400).json({ error: 'Harga jual harus angka 0 atau lebih.' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO products (sku, name, category_id, unit, price, min_stock, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        sku?.trim() || `PRD-${Date.now().toString().slice(-6)}`,
        name.trim(),
        categoryId || null,
        unit?.trim() || 'pcs',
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

module.exports = router;
