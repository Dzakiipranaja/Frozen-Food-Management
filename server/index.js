const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/products.routes');
const saleRoutes = require('./routes/sales.routes');
const stockInRoutes = require('./routes/stockin.routes');
const stockAdjustmentRoutes = require('./routes/stock.adjustments.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/users.routes');
const aiRoutes = require('./routes/ai.routes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(clean)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json());

// Health check
app.get('/api', (req, res) => {
  res.json({ message: 'Halo dari Node.js backend!', status: 'ok' });
});

// Mount router di bawah awalan /api/v1 (menyesuaikan konvensi frontend)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/transactions', saleRoutes);
app.use('/api/v1/stock-in', stockInRoutes);
app.use('/api/v1/stock-adjustments', stockAdjustmentRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/ai', aiRoutes);

// Handler 404 untuk /api
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

// Error handler umum
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[server]', err.stack || err.message);
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'Terjadi kesalahan server.' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
