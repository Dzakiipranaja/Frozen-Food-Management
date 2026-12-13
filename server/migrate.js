/**
 * Migrasi kecil & idempotent untuk kolom tambahan yang dipakai frontend
 * namun belum ada saat skema v2 dijalankan:
 *   - products.unit      : satuan jual (bungkus, pack, botol, ...)
 *   - products.movement  : Fast/Slow (slot Data Science)
 *
 * Cara pakai: cd server && npm run db:migrate
 * Aman dijalankan berulang (ADD COLUMN IF NOT EXISTS).
 */
require('dotenv').config();
const { pool } = require('./db');

async function migrate() {
  const client = await pool.connect();
  try {
    const statements = [
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS unit VARCHAR(30) NOT NULL DEFAULT 'pcs'`,
      `ALTER TABLE products
        ADD COLUMN IF NOT EXISTS movement VARCHAR(10) NOT NULL DEFAULT 'Fast'`,
      `ALTER TABLE users
        ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ`,
      `ALTER TABLE users
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
    ];
    // CONSTRAINT tidak punya IF NOT EXISTS -> jalankan lewat DO block agar aman.
    const doAdd = `
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_movement'
        ) THEN
          ALTER TABLE products ADD CONSTRAINT chk_products_movement
            CHECK (movement IN ('Fast', 'Slow'));
        END IF;
      END $$;
    `;

    for (const stmt of statements) {
      await client.query(stmt);
    }
    await client.query(doAdd);
    console.log('[migrate] Kolom tambahan tersedia (products.unit/movement, users.last_login_at/updated_at).');
  } catch (err) {
    console.error('[migrate] Gagal:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
