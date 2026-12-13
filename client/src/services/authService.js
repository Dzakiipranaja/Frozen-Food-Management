import apiClient, { SESSION_KEY } from './apiClient'
import { ROLES } from '../routes/menuConfig'

// Akun demo untuk ditampilkan di halaman Login (petunjuk pengguna).
// Login sebenarnya memanggil POST /api/v1/auth/login.
export const DEMO_ACCOUNTS = [
  {
    id: '1',
    username: 'vivien.s',
    demoPassword: 'demo-pemilik',
    name: 'Vivien S.',
    initials: 'VS',
    role: ROLES.PEMILIK,
    roleLabel: 'Pemilik',
    shift: 'Shift Pagi',
    active: true,
  },
  {
    id: '2',
    username: 'rina.safitri',
    demoPassword: 'demo-pegawai',
    name: 'Rina Safitri',
    initials: 'RS',
    role: ROLES.PEGAWAI,
    roleLabel: 'Pegawai',
    shift: 'Shift Pagi',
    active: true,
  },
]

function computeInitials(name) {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'US'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function normalizeShift(role, shift) {
  if (role === 'pemilik') return 'Shift Pagi'
  if (shift === 'Sore' || shift === 'Shift Sore') return 'Shift Sore'
  return 'Shift Pagi'
}

// Ubah bentuk user backend -> bentuk sesi frontend (pemilik/pegawai + active).
function toFrontendUser(user) {
  const role = user.role === 'owner' ? ROLES.PEMILIK : ROLES.PEGAWAI
  return {
    id: String(user.id),
    username: user.email ?? user.username,
    name: user.name,
    initials: computeInitials(user.name),
    role,
    roleLabel: role === ROLES.PEMILIK ? 'Pemilik' : 'Pegawai',
    shift: normalizeShift(role, user.shift),
    active: user.isActive !== false,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt ?? null,
  }
}

// Ubah daftar user backend -> daftar akun frontend untuk halaman Kelola Akun.
function toFrontendAccount(user) {
  return {
    id: String(user.id),
    username: user.email ?? user.username,
    name: user.name,
    initials: computeInitials(user.name),
    role: user.role === 'owner' ? ROLES.PEMILIK : ROLES.PEGAWAI,
    roleLabel: user.role === 'owner' ? 'Pemilik' : 'Pegawai',
    shift: normalizeShift(user.role === 'owner' ? ROLES.PEMILIK : ROLES.PEGAWAI, user.shift),
    active: user.isActive !== false,
    lastLoginAt: user.lastLoginAt ?? null,
  }
}

// POST /api/v1/auth/login
export async function login({ username, password }) {
  const { data } = await apiClient.post('/auth/login', { username, password })
  const session = {
    token: data.token,
    user: toFrontendUser(data.user),
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.user?.role || !parsed?.token) return null
    return parsed
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function clearStoredSession() {
  localStorage.removeItem(SESSION_KEY)
}

// Pembaca sinkron untuk inisialisasi awal (tanpa koneksi); data nyata dari listAccounts().
export function getStoredAccounts() {
  return []
}

// GET /api/v1/users -> daftar akun (khusus pemilik)
export async function listAccounts() {
  const { data } = await apiClient.get('/users')
  return data.users.map(toFrontendAccount)
}

// POST /api/v1/users
export async function createAccount({ name, username, password, role = ROLES.PEGAWAI, shift = 'Pagi', active = true }) {
  const cleanName = String(name ?? '').trim()
  const cleanUsername = String(username ?? '').trim().toLowerCase()
  const cleanPassword = String(password ?? '')

  if (!cleanName) throw new Error('Nama lengkap wajib diisi.')
  if (!cleanUsername) throw new Error('Username wajib diisi.')
  if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
    throw new Error('Username hanya boleh huruf, angka, titik, atau garis bawah (min. 3 karakter).')
  }
  if (cleanPassword.length < 6) {
    throw new Error('Kata sandi sementara minimal 6 karakter.')
  }

  const apiRole = role === ROLES.PEMILIK ? 'owner' : 'employee'
  const { data } = await apiClient.post('/users', {
    name: cleanName,
    username: cleanUsername,
    password: cleanPassword,
    role: apiRole,
    shift,
    isActive: Boolean(active),
  })

  const accounts = await listAccounts()
  return { account: data.user ? toFrontendAccount(data.user) : null, accounts }
}

// PUT /api/v1/users/:id
export async function updateAccount(
  accountId,
  { name, username, role, shift, active },
  currentUserId = null,
) {
  const cleanName = String(name ?? '').trim()
  const cleanUsername = String(username ?? '').trim().toLowerCase()

  if (!cleanName) throw new Error('Nama lengkap wajib diisi.')
  if (!cleanUsername) throw new Error('Username wajib diisi.')
  if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
    throw new Error('Username hanya boleh huruf, angka, titik, atau garis bawah (min. 3 karakter).')
  }

  const apiRole = role === ROLES.PEMILIK ? 'owner' : 'employee'
  const { data } = await apiClient.put(`/users/${accountId}`, {
    name: cleanName,
    username: cleanUsername,
    role: apiRole,
    shift,
    isActive: typeof active === 'boolean' ? active : undefined,
  })

  const accounts = await listAccounts()
  return { account: data.user ? toFrontendAccount(data.user) : null, accounts }
}

// PATCH /api/v1/users/:id/status
export async function toggleAccountActive(accountId, active, currentUserId = null) {
  const { data } = await apiClient.patch(`/users/${accountId}/status`, {
    isActive: Boolean(active),
  })
  const accounts = await listAccounts()
  return { account: data.user ? toFrontendAccount(data.user) : null, accounts }
}

// POST /api/v1/users/:id/reset-password
export async function resetAccountPassword(accountId) {
  const { data } = await apiClient.post(`/users/${accountId}/reset-password`)
  const accounts = await listAccounts()
  return { temporaryPassword: data.temporaryPassword, accounts }
}

// Reset akun demo dilakukan lewat endpoint admin/reset-demo seluruh data demo.
export async function resetDemoAccounts() {
  return []
}
