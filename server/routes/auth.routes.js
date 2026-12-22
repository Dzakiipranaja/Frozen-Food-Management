const express = require('express');
const bcrypt = require('bcryptjs');
const { query } = require('../db');
const { serializeUser } = require('../lib/serialize');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/v1/auth/login
// Body: { username, password }
// Frontend mengirim "username"; di DB disimpan di kolom email.
router.post('/login', async (req, res) => {
  try {
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: 'Username dan kata sandi wajib diisi.' });
    }

    const { rows } = await query(
      `SELECT * FROM users WHERE LOWER(email) = $1`,
      [username],
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Username atau kata sandi salah. Coba lagi.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Username atau kata sandi salah. Coba lagi.' });
    }

    if (user.is_active === false) {
      return res.status(403).json({ error: 'Akun ini sedang dinonaktifkan. Hubungi Pemilik.' });
    }

    const token = signToken(user);
    // Satu query UPDATE ... RETURNING untuk mengurangi latensi login ke Neon PostgreSQL.
    const { rows: freshUser } = await query(
      `UPDATE users
          SET last_login_at = NOW()
        WHERE id = $1
        RETURNING id, name, email, role, shift, is_active, created_at, last_login_at, updated_at`,
      [user.id],
    );
    return res.json({ token, user: serializeUser(freshUser[0]) });
  } catch (err) {
    console.error('[auth/login]', err.message);
    return res.status(500).json({ error: 'Terjadi kesalahan server.' });
  }
});

// GET /api/v1/auth/me -> profil pengguna yang sedang login
router.get('/me', requireAuth, async (req, res) => {
  try {
    return res.json({ user: serializeUser(req.user) });
  } catch (err) {
    console.error('[auth/me]', err.message);
    return res.status(500).json({ error: 'Terjadi kesalahan server.' });
  }
});

module.exports = router;
