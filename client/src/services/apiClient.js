import axios from 'axios'

// Struktur Axios untuk backend Express (konvensi /api/v1/...).
// Nama env production yang dipakai: VITE_API_URL (URL backend Render di Vercel).
// VITE_API_BASE_URL dipertahankan sebagai alias agar tidak merusak konfigurasi lama.
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_API_BASE_URL ??
  'http://localhost:5000/api/v1'

const SESSION_KEY = 'sindoe_135_session'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Sisipkan token JWT dari localStorage pada setiap request yang butuh autentikasi.
apiClient.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) {
      const session = JSON.parse(raw)
      if (session?.token) {
        config.headers.Authorization = `Bearer ${session.token}`
      }
    }
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  return config
})

// Normalisasi error menjadi Error dengan pesan yang ramah untuk UI.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      (error.response ? `Gagal terhubung (${error.response.status}).` : 'Tidak ada koneksi ke server.')
    error.message = message
    return Promise.reject(error)
  },
)

export default apiClient
export { SESSION_KEY }
