import { ROLES } from '../routes/menuConfig'

const SESSION_STORAGE_KEY = 'sindoe_135_session'
const ACCOUNTS_STORAGE_KEY = 'sindoe_135_accounts_v1'

// Kredensial akun demo untuk pengujian lokal sebelum backend /api/v1/auth/login aktif.
// CATATAN KEAMANAN: Kata sandi di bawah ini hanya mock untuk demo frontend;
// hashing kata sandi (bcrypt/argon2) dan verifikasi dilakukan di backend nanti.
export const DEMO_ACCOUNTS = [
  {
    id: 'usr-pemilik-1',
    username: 'vivien.s',
    demoPassword: 'demo-pemilik',
    name: 'Vivien S.',
    initials: 'VS',
    role: ROLES.PEMILIK,
    roleLabel: 'Pemilik',
    shift: 'Shift Pagi',
    active: true,
    lastLoginAt: '2026-11-26T07:50:00.000Z',
  },
  {
    id: 'usr-pegawai-1',
    username: 'rina.safitri',
    demoPassword: 'demo-pegawai',
    name: 'Rina Safitri',
    initials: 'RS',
    role: ROLES.PEGAWAI,
    roleLabel: 'Pegawai',
    shift: 'Shift Pagi',
    active: true,
    lastLoginAt: '2026-11-26T07:02:00.000Z',
  },
]

// Seed awal daftar akun untuk halaman Kelola Akun Pegawai (sesuai Figma).
const INITIAL_ACCOUNTS = [
  ...DEMO_ACCOUNTS,
  {
    id: 'usr-pegawai-2',
    username: 'dimas.p',
    demoPassword: 'demo-pegawai',
    name: 'Dimas Pratama',
    initials: 'DP',
    role: ROLES.PEGAWAI,
    roleLabel: 'Pegawai',
    shift: 'Shift Sore',
    active: true,
    lastLoginAt: '2026-11-25T15:05:00.000Z',
  },
]

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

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
  if (role === ROLES.PEMILIK) return 'Shift Pagi'
  if (shift === 'Sore' || shift === 'Shift Sore') return 'Shift Sore'
  return 'Shift Pagi'
}

// Hapus field kata sandi sebelum dikirim ke UI daftar akun.
function sanitizeAccount(account) {
  return {
    id: account.id,
    username: account.username,
    name: account.name,
    initials: account.initials || computeInitials(account.name),
    role: account.role,
    roleLabel: account.role === ROLES.PEMILIK ? 'Pemilik' : 'Pegawai',
    shift: account.shift,
    active: account.active !== false,
    lastLoginAt: account.lastLoginAt ?? null,
  }
}

function readAccountsRaw() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    if (!raw) {
      const seed = INITIAL_ACCOUNTS.map((acc) => ({ ...acc }))
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = INITIAL_ACCOUNTS.map((acc) => ({ ...acc }))
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    return parsed
  } catch {
    return INITIAL_ACCOUNTS.map((acc) => ({ ...acc }))
  }
}

function writeAccountsRaw(list) {
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(list))
  return list
}

export function getStoredAccounts() {
  return readAccountsRaw().map(sanitizeAccount)
}

export function resetDemoAccounts() {
  const seed = INITIAL_ACCOUNTS.map((acc) => ({ ...acc }))
  writeAccountsRaw(seed)
  return seed.map(sanitizeAccount)
}

// Mock GET /api/v1/users
export async function listAccounts() {
  await delay(180)
  return getStoredAccounts()
}

// Mock POST /api/v1/users
export async function createAccount({ name, username, password, role = ROLES.PEGAWAI, shift = 'Pagi', active = true }) {
  await delay(320)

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

  const list = readAccountsRaw()
  if (list.some((acc) => acc.username.toLowerCase() === cleanUsername)) {
    throw new Error('Username sudah digunakan oleh akun lain.')
  }

  const normalizedRole = role === ROLES.PEMILIK ? ROLES.PEMILIK : ROLES.PEGAWAI
  const newAccount = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    username: cleanUsername,
    // Hanya mock untuk demo; hashing dilakukan backend nanti.
    demoPassword: cleanPassword,
    name: cleanName,
    initials: computeInitials(cleanName),
    role: normalizedRole,
    roleLabel: normalizedRole === ROLES.PEMILIK ? 'Pemilik' : 'Pegawai',
    shift: normalizeShift(normalizedRole, shift),
    active: Boolean(active),
    lastLoginAt: null,
  }

  const updated = [...list, newAccount]
  writeAccountsRaw(updated)
  return { account: sanitizeAccount(newAccount), accounts: updated.map(sanitizeAccount) }
}

// Mock PUT /api/v1/users/:id
export async function updateAccount(
  accountId,
  { name, username, role, shift, active },
  currentUserId = null,
) {
  await delay(320)

  const cleanName = String(name ?? '').trim()
  const cleanUsername = String(username ?? '').trim().toLowerCase()

  if (!cleanName) throw new Error('Nama lengkap wajib diisi.')
  if (!cleanUsername) throw new Error('Username wajib diisi.')
  if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
    throw new Error('Username hanya boleh huruf, angka, titik, atau garis bawah (min. 3 karakter).')
  }

  const list = readAccountsRaw()
  const existing = list.find((acc) => acc.id === accountId)
  if (!existing) throw new Error('Akun tidak ditemukan.')

  if (list.some((acc) => acc.id !== accountId && acc.username.toLowerCase() === cleanUsername)) {
    throw new Error('Username sudah digunakan oleh akun lain.')
  }

  const nextRole = role === ROLES.PEMILIK ? ROLES.PEMILIK : ROLES.PEGAWAI
  const nextActive = typeof active === 'boolean' ? active : existing.active !== false

  if (accountId === currentUserId && !nextActive) {
    throw new Error('Akun yang sedang Anda gunakan tidak bisa dinonaktifkan.')
  }

  const activeOwnersAfter = list.filter((acc) => {
    if (acc.id === accountId) return nextRole === ROLES.PEMILIK && nextActive
    return acc.role === ROLES.PEMILIK && acc.active !== false
  })
  if (activeOwnersAfter.length === 0) {
    throw new Error('Minimal harus ada satu akun Pemilik yang aktif.')
  }

  const updatedAccount = {
    ...existing,
    name: cleanName,
    username: cleanUsername,
    initials: computeInitials(cleanName),
    role: nextRole,
    roleLabel: nextRole === ROLES.PEMILIK ? 'Pemilik' : 'Pegawai',
    shift: normalizeShift(nextRole, shift),
    active: nextActive,
  }

  const updated = list.map((acc) => (acc.id === accountId ? updatedAccount : acc))
  writeAccountsRaw(updated)
  return { account: sanitizeAccount(updatedAccount), accounts: updated.map(sanitizeAccount) }
}

// Mock PATCH /api/v1/users/:id/status
export async function toggleAccountActive(accountId, active, currentUserId = null) {
  await delay(280)

  const list = readAccountsRaw()
  const existing = list.find((acc) => acc.id === accountId)
  if (!existing) throw new Error('Akun tidak ditemukan.')

  const nextActive = Boolean(active)
  if (accountId === currentUserId && !nextActive) {
    throw new Error('Akun yang sedang Anda gunakan tidak bisa dinonaktifkan.')
  }

  if (existing.role === ROLES.PEMILIK && !nextActive) {
    const otherActiveOwners = list.filter(
      (acc) => acc.id !== accountId && acc.role === ROLES.PEMILIK && acc.active !== false,
    )
    if (otherActiveOwners.length === 0) {
      throw new Error('Pemilik terakhir yang aktif tidak dapat dinonaktifkan.')
    }
  }

  const updatedAccount = { ...existing, active: nextActive }
  const updated = list.map((acc) => (acc.id === accountId ? updatedAccount : acc))
  writeAccountsRaw(updated)
  return { account: sanitizeAccount(updatedAccount), accounts: updated.map(sanitizeAccount) }
}

// Mock POST /api/v1/users/:id/reset-password
export async function resetAccountPassword(accountId) {
  await delay(300)

  const list = readAccountsRaw()
  const existing = list.find((acc) => acc.id === accountId)
  if (!existing) throw new Error('Akun tidak ditemukan.')

  // Kata sandi sementara mock untuk demo; hashing dilakukan backend nanti.
  const suffix = String(Math.floor(100 + Math.random() * 900))
  const temporaryPassword = `Sindoe${suffix}!`

  const updated = list.map((acc) =>
    acc.id === accountId ? { ...acc, demoPassword: temporaryPassword } : acc,
  )
  writeAccountsRaw(updated)
  return {
    account: sanitizeAccount(existing),
    temporaryPassword,
    accounts: updated.map(sanitizeAccount),
  }
}

// Mock login; nanti diganti POST /api/v1/auth/login lewat apiClient.
export async function login({ username, password }) {
  await delay(650)

  const normalized = username.trim().toLowerCase()
  const accounts = readAccountsRaw()
  const matched = accounts.find((acc) => acc.username.toLowerCase() === normalized)

  if (!matched || matched.demoPassword !== password) {
    throw new Error('Username atau kata sandi salah. Coba lagi.')
  }

  if (matched.active === false) {
    throw new Error('Akun ini sedang dinonaktifkan. Hubungi Pemilik.')
  }

  const nowIso = new Date().toISOString()
  const updatedAccounts = accounts.map((acc) =>
    acc.id === matched.id ? { ...acc, lastLoginAt: nowIso } : acc,
  )
  writeAccountsRaw(updatedAccounts)

  const safeUser = sanitizeAccount({ ...matched, lastLoginAt: nowIso })
  const session = {
    token: `mock-token-${safeUser.id}-${Date.now()}`,
    user: safeUser,
  }

  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  return session
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.user?.role || !parsed?.token) return null
    return parsed
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }
}

export function clearStoredSession() {
  localStorage.removeItem(SESSION_STORAGE_KEY)
}
