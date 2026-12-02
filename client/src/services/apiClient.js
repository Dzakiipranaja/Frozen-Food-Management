import axios from 'axios'

// Struktur Axios untuk backend Express (konvensi /api/v1/...).
// Endpoint dipakai mulai tahap fitur; saat ini hanya konfigurasi dasar.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export default apiClient
