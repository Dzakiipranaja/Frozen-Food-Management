const { Pool, types } = require('pg');
require('dotenv').config();

// Kolom DATE (OID 1082) dikembalikan sebagai teks 'YYYY-MM-DD' langsung dari Postgres,
// bukan objek Date lokal — menghindari pergeseran hari karena timezone.
types.setTypeParser(types.builtins.DATE, (value) => value);

// Kumpulan koneksi PostgreSQL. Konfigurasi diambil dari environment (server/.env):
//   PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'toko',
});

pool.on('error', (err) => {
  console.error('[db] koneksi idle error:', err.message);
});

// Helper: jalankan query tunggal
async function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
