import axios from 'axios'

// Struktur Axios untuk backend Express (konvensi /api/v1/...).
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Kirim token JWT dari localStorage pada setiap request yang butuh autentikasi.
const SESSION_KEY = 'sindoe_135_session'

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

// Normalisasi error menjadi Error dengan pesan yang ramah untuk toast.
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
