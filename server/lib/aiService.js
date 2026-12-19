/**
 * Layanan panggilan ke AI Service rekan (Verceel) — moedyaa/sindoe135-ai-service.
 *
 * Backend Express (server) yang memanggil Verceel — sesuai kontrak:
 *   "Dipanggil dari backend, bukan langsung dari browser."
 * SERVICE_API_KEY dibaca dari env (server/.env, gitignored) agar tidak bocor ke bundle.
 */
const https = require('https');
const http = require('http');

const BASE_URL =
  process.env.AI_SERVICE_URL || 'https://sindoe135-ai-service.vercel.app';
const API_KEY = process.env.AI_SERVICE_API_KEY || '';
const TIMEOUT_MS = Number(process.env.AI_SERVICE_TIMEOUT_MS || 45000);

class AiServiceError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = 'AiServiceError';
    this.status = status;
    this.details = details;
  }
}

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const payload = body ? JSON.stringify(body) : null;

    const transport = url.protocol === 'http:' ? http : https;
    const req = transport.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
        timeout: TIMEOUT_MS,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = data ? JSON.parse(data) : null;
          } catch {
            parsed = null;
          }
          const ok = res.statusCode >= 200 && res.statusCode < 300;
          if (ok) return resolve(parsed);

          const message =
            parsed?.error?.message ||
            parsed?.detail ||
            `AI Service mengembalikan status ${res.statusCode}`;
          reject(new AiServiceError(message, res.statusCode, parsed));
        });
      },
    );

    req.on('timeout', () => {
      req.destroy(new AiServiceError('AI Service kehabisan waktu (timeout). Coba lagi.', 504));
    });
    req.on('error', (err) => {
      if (err instanceof AiServiceError) return reject(err);
      reject(new AiServiceError(`Gagal terhubung ke AI Service: ${err.message}`, 502));
    });

    if (payload) req.write(payload);
    req.end();
  });
}

// POST /recommend-restock
function recommendRestock(payload) {
  return request('POST', '/recommend-restock', payload);
}

// POST /summary
function generateSummary(payload) {
  return request('POST', '/summary', payload);
}

module.exports = {
  request,
  recommendRestock,
  generateSummary,
  AiServiceError,
};
