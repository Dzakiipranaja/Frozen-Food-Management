const { query } = require('../db');
const { serializeProduct } = require('./serialize');

// Ambil seluruh produk + batch aktif + kategori dalam satu kumpulan query.
// Dipakai ulang oleh GET /products, /stock (list), dll.
async function fetchProductsWithBatches({ onlyActive = true } = {}) {
  const where = onlyActive ? 'WHERE p.is_active IS TRUE' : '';
  const { rows } = await query(
    `SELECT p.id, p.sku, p.name, p.brand, p.unit, p.movement, p.movement_status, p.external_id,
            p.price, p.stock, p.min_stock,
            p.is_active, p.created_at, p.updated_at,
            c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${where}
     ORDER BY p.name ASC`,
  );

  if (rows.length === 0) return [];

  const productIds = rows.map((r) => r.id);
  const { rows: batchRows } = await query(
    `SELECT id, product_id, qty_remaining, expiry_date
     FROM inventory_batches
     WHERE product_id = ANY($1) AND qty_remaining > 0
     ORDER BY expiry_date ASC, id ASC`,
    [productIds],
  );

  const batchMap = new Map();
  for (const b of batchRows) {
    const key = String(b.product_id);
    if (!batchMap.has(key)) batchMap.set(key, []);
    batchMap.get(key).push(b);
  }

  return rows.map((row) => serializeProduct(row, batchMap.get(String(row.id)) ?? []));
}

module.exports = { fetchProductsWithBatches };
