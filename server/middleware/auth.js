const jwt = require('jsonwebtoken');
const { query } = require('../db');
const { serializeUser } = require('../lib/serialize');

const JWT_SECRET = process.env.JWT_SECRET || 'ganti-dengan-secret-panjang-dan-acak';

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, JWT_SECRET, { expiresIn: '12h' });
}

// Middleware: pastikan ada token Bearer yang valid dan usernya aktif.
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Autentikasi diperlukan.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Sesi kedaluwarsa, silakan masuk kembali.' });
  }

  const { rows } = await query(`SELECT * FROM users WHERE id = $1 AND is_active = TRUE`, [
    payload.sub,
  ]);

  if (rows.length === 0) {
    return res.status(401).json({ error: 'Akun tidak ditemukan atau dinonaktifkan.' });
  }

  req.user = rows[0];
  req.userPayload = payload;
  next();
}

// Middleware: batasi akses route untuk peran tertentu (owner/employee).
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Autentikasi diperlukan.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tidak memiliki izin untuk aksi ini.' });
    }
    next();
  };
}

module.exports = { signToken, requireAuth, requireRole, JWT_SECRET };
