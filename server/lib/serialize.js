/**
 * Helpers untuk mengubah baris PostgreSQL menjadi bentuk objek yang
 * dipahami frontend (client/src/...). ID BIGINT dikonversi ke string agar
 * aman dipakai sebagai kunci React dan dibandingkan dengan ID dari keranjang.
 */

// Map nilai payment_method DB -> label pemakaian frontend
const PAYMENT_LABEL = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
  card: 'Debit',
  unknown: 'Historis',
};

const ROLE_LABEL = {
  owner: 'Pemilik',
  employee: 'Pegawai',
};

function serializeUser(user) {
  if (!user) return null;
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABEL[user.role] ?? user.role,
    shift: user.shift ?? null,
    isActive: user.is_active,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at ?? null,
    updatedAt: user.updated_at ?? null,
  };
}

// Serialisasi produk LAKUKAN setelah kueri menggabungkan category & batch.
// Param:
//   rows      - baris products yang sudah punya category (name) dan unit/movement
//   batchMap  - Map<string, batchRows[]> batch aktif per product_id
function serializeProduct(row, batches) {
  return {
    id: String(row.id),
    sku: row.sku,
    name: row.name,
    brand: row.brand ?? null,
    category: row.category_name ?? 'Lainnya',
    unit: row.unit ?? 'pcs',
    movement: row.movement ?? 'Fast',
    movementStatus: row.movement_status ?? 'Aktif',
    externalId: row.external_id ?? null,
    price: Number(row.price),
    stock: Number(row.stock),
    minStock: Number(row.min_stock),
    isActive: row.is_active,
    batches: (batches ?? []).map((b) => ({
      id: String(b.id),
      qty: Number(b.qty_remaining),
      expiryDate: toISODate(b.expiry_date),
    })),
  };
}

function toISODate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const yyyy = value.getFullYear();
    const mm = String(value.getMonth() + 1).padStart(2, '0');
    const dd = String(value.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return String(value).slice(0, 10);
}

// Serialisasi penjualan + item-nya
function serializeSale(sale, items, user) {
  return {
    id: String(sale.id),
    code: sale.code,
    createdAt: sale.created_at,
    paymentMethod: PAYMENT_LABEL[sale.payment_method] ?? sale.payment_method,
    total: Number(sale.total),
    staff: serializeUser(user) ?? { id: 'unknown', name: 'Petugas', roleLabel: 'Pegawai' },
    items: (items ?? []).map((si) => ({
      productId: String(si.product_id),
      name: si.product_name,
      price: Number(si.unit_price),
      qty: Number(si.qty),
      subtotal: Number(si.subtotal),
    })),
  };
}

// Serialisasi barang masuk (stock_receipt + item)
function serializeStockIn(entry, user) {
  return {
    id: String(entry.id),
    entryDate: toISODate(entry.entry_date),
    createdAt: entry.created_at,
    invoiceNumber: entry.invoice_number ?? '',
    note: entry.note ?? '',
    productId: String(entry.product_id),
    productName: entry.product_name,
    qty: Number(entry.qty),
    expiryDate: toISODate(entry.expiry_date),
    staff: serializeUser(user) ?? { id: 'unknown', name: 'Petugas', roleLabel: 'Pegawai' },
  };
}

function serializeAdjustment(adj) {
  return {
    id: String(adj.id),
    createdAt: adj.created_at,
    productId: String(adj.product_id),
    productName: adj.product_name ?? '',
    previousStock: Number(adj.previous_stock),
    newStock: Number(adj.new_stock),
    delta: Number(adj.delta),
    reason: adj.reason,
    note: adj.note ?? '',
  };
}

module.exports = {
  serializeUser,
  serializeProduct,
  serializeSale,
  serializeStockIn,
  serializeAdjustment,
  PAYMENT_LABEL,
  toISODate,
};
