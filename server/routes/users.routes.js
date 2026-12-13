const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { serializeUser } = require('../lib/serialize');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Seluruh route kelola akun khusus pemilik.
router.use(requireAuth, requireRole('owner'));

// GET /api/v1/users -> daftar seluruh akun (untuk halaman Kelola Akun)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, shift, is_active, created_at, last_login_at
         FROM users
        ORDER BY is_active DESC, name ASC`,
    );
    return res.json({ users: rows.map(serializeUser) });
  } catch (err) {
    console.error('[users GET]', err.message);
    return res.status(500).json({ error: 'Gagal mengambil daftar akun.' });
  }
});

// POST /api/v1/users -> buat akun baru
router.post('/', async (req, res) => {
  const { name, username, password, role = 'employee', shift = 'Pagi', isActive = true } =
    req.body ?? {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
  }
  const cleanUsername = String(username ?? '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
    return res
      .status(400)
      .json({ error: 'Username hanya boleh huruf, angka, titik, atau garis bawah (min. 3 karakter).' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Kata sandi sementara minimal 6 karakter.' });
  }
  const nextRole = role === 'owner' ? 'owner' : 'employee';
  const nextShift = nextRole === 'owner' ? 'Shift Pagi' : shift === 'Sore' ? 'Shift Sore' : 'Shift Pagi';

  try {
    const { rows } = await pool.query(
      `SELECT id FROM users WHERE email = $1`,
      [cleanUsername],
    );
    if (rows.length) {
      return res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
    }

    const hash = await bcrypt.hash(String(password), 10);
    const { rows: created } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, shift, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, role, shift, is_active, created_at, last_login_at`,
      [name.trim(), cleanUsername, hash, nextRole, nextShift, Boolean(isActive)],
    );
    return res.status(201).json({ user: serializeUser(created[0]) });
  } catch (err) {
    console.error('[users POST]', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
    }
    return res.status(500).json({ error: 'Gagal menyimpan akun.' });
  }
});

// PUT /api/v1/users/:id -> perbarui akun
router.put('/:id', async (req, res) => {
  const id = req.params.id;
  const currentUserId = req.user?.id ? String(req.user.id) : null;
  const { name, username, role, shift, isActive } = req.body ?? {};

  try {
    const { rows } = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'Akun tidak ditemukan.' });

    const cleanName = (name ?? existing.name).trim();
    if (!cleanName) return res.status(400).json({ error: 'Nama lengkap wajib diisi.' });

    let cleanUsername = (username ?? existing.email).trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      // Izinkan nilai yang sama dari DB tetap valid.
      cleanUsername = String(username).trim().toLowerCase();
    }
    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      return res
        .status(400)
        .json({ error: 'Username hanya boleh huruf, angka, titik, atau garis bawah (min. 3 karakter).' });
    }

    const check = await pool.query(`SELECT id FROM users WHERE email = $1 AND id <> $2`, [
      cleanUsername,
      id,
    ]);
    if (check.rows.length) {
      return res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
    }

    const nextRole = role && role !== existing.role ? (role === 'owner' ? 'owner' : 'employee') : existing.role;
    const nextShift =
      nextRole === 'owner'
        ? 'Shift Pagi'
        : shift === 'Sore' || shift === 'Shift Sore'
          ? 'Shift Sore'
          : existing.shift === 'Shift Sore'
            ? 'Shift Sore'
            : 'Shift Pagi';

    let nextActive = existing.is_active;
    if (typeof isActive === 'boolean') nextActive = isActive;

    // Jangan biarkan akun pemilik terakhir dinonaktifkan/diturunkan statusnya.
    if (id === currentUserId && !nextActive) {
      return res.status(400).json({ error: 'Akun yang sedang Anda gunakan tidak bisa dinonaktifkan.' });
    }
    if (existing.role === 'owner' && nextRole !== 'owner') {
      const otherOwners = await pool.query(
        `SELECT id FROM users WHERE role = 'owner' AND is_active = TRUE AND id <> $1`,
        [id],
      );
      if (otherOwners.rows.length === 0) {
        return res.status(400).json({ error: 'Minimal harus ada satu akun Pemilik yang aktif.' });
      }
    }
    if (existing.role === 'owner' && !nextActive) {
      const otherActiveOwners = await pool.query(
        `SELECT id FROM users WHERE role = 'owner' AND is_active = TRUE AND id <> $1`,
        [id],
      );
      if (otherActiveOwners.rows.length === 0) {
        return res.status(400).json({ error: 'Pemilik terakhir yang aktif tidak dapat dinonaktifkan.' });
      }
    }

    const { rows: updated } = await pool.query(
      `UPDATE users
          SET name = $1, email = $2, role = $3, shift = $4, is_active = $5,
              updated_at = NOW()
        WHERE id = $6
        RETURNING id, name, email, role, shift, is_active, created_at, last_login_at`,
      [cleanName, cleanUsername, nextRole, nextShift, nextActive, id],
    );
    return res.json({ user: serializeUser(updated[0]) });
  } catch (err) {
    console.error('[users PUT]', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Username sudah digunakan oleh akun lain.' });
    }
    return res.status(500).json({ error: 'Gagal memperbarui akun.' });
  }
});

// PATCH /api/v1/users/:id/status -> ubah aktif/nonaktif
router.patch('/:id/status', async (req, res) => {
  const id = req.params.id;
  const currentUserId = req.user?.id ? String(req.user.id) : null;
  const isActive = Boolean(req.body?.isActive);

  try {
    const { rows } = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'Akun tidak ditemukan.' });

    if (id === currentUserId && !isActive) {
      return res.status(400).json({ error: 'Akun yang sedang Anda gunakan tidak bisa dinonaktifkan.' });
    }

    if (existing.role === 'owner' && !isActive) {
      const otherOwners = await pool.query(
        `SELECT id FROM users WHERE role = 'owner' AND is_active = TRUE AND id <> $1`,
        [id],
      );
      if (otherOwners.rows.length === 0) {
        return res.status(400).json({ error: 'Pemilik terakhir yang aktif tidak dapat dinonaktifkan.' });
      }
    }

    const { rows: updated } = await pool.query(
      `UPDATE users SET is_active = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id, name, email, role, shift, is_active, created_at, last_login_at`,
      [isActive, id],
    );
    return res.json({ user: serializeUser(updated[0]) });
  } catch (err) {
    console.error('[users status]', err.message);
    return res.status(500).json({ error: 'Gagal mengubah status akun.' });
  }
});

// POST /api/v1/users/:id/reset-password -> kata sandi sementara
router.post('/:id/reset-password', async (req, res) => {
  const id = req.params.id;
  try {
    const { rows } = await pool.query(`SELECT id FROM users WHERE id = $1`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Akun tidak ditemukan.' });

    const suffix = String(Math.floor(100 + Math.random() * 900));
    const temporaryPassword = `Sindoe${suffix}!`;
    const hash = await bcrypt.hash(temporaryPassword, 10);
    await pool.query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [
      hash,
      id,
    ]);
    return res.json({ temporaryPassword });
  } catch (err) {
    console.error('[users reset-password]', err.message);
    return res.status(500).json({ error: 'Gagal mereset kata sandi akun.' });
  }
});

module.exports = router;
