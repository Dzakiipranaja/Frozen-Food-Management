const { Pool, types } = require('pg');
require('dotenv').config();

// Kolom DATE (OID 1082) dikembalikan sebagai teks 'YYYY-MM-DD' langsung dari Postgres,
// bukan objek Date lokal — menghindari pergeseran hari karena timezone.
types.setTypeParser(types.builtins.DATE, (value) => value);

// Pilih sumber konfigurasi database:
//   PRODUCTION (mis. Neon di Render): pakai DATABASE_URL — satu string lengkap,
//     biasanya sudah memuat '?sslmode=require'. Untuk Neon SSL wajib aktif.
//   DEVELOPMENT (Docker lokal)     : tidak ada DATABASE_URL -> pakai var terpisah
//     PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE.
const connectionString = process.env.DATABASE_URL || null;

// Hanya aktifkan SSL bila memakai DATABASE_URL (production / Neon online).
// rejectUnauthorized false dipakai untuk layanan hosted (Neon) dengan sertifikat yang
// tidak dapat diverifikasi ke chain lokal; aman untuk koneksi via SSL/TLS.
const ssl = connectionString ? { rejectUnauthorized: false } : false;

// Kumpulan koneksi PostgreSQL.
const pool = connectionString
  ? new Pool({ connectionString, ssl })
  : new Pool({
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
