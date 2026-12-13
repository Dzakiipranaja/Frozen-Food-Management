import apiClient from './apiClient'

const STORAGE_KEY = 'sindoe_135_session'

// Akun demo untuk ditampilkan di halaman Login (pengujian lokal).
// Login sebenarnya dilakukan ke backend /api/v1/auth/login.
export const DEMO_ACCOUNTS = [
  {
    id: '1',
    username: 'vivien.s',
    demoPassword: 'demo-pemilik',
    name: 'Vivien S.',
    initials: 'VS',
    role: 'pemilik',
    roleLabel: 'Pemilik',
    shift: 'Shift Pagi',
  },
  {
    id: '2',
    username: 'rina.safitri',
    demoPassword: 'demo-pegawai',
    name: 'Rina Safitri',
    initials: 'RS',
    role: 'pegawai',
    roleLabel: 'Pegawai',
    shift: 'Shift Pagi',
  },
]

function initialsOf(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?'
}

// Map user dari respons backend -> bentuk sesi frontend.
function toSessionUser(user) {
  return {
    id: String(user.id),
    username: user.email ?? user.username, // di DB kolom email dipakai sebagai username
    name: user.name,
    initials: initialsOf(user.name),
    role: user.role === 'owner' ? 'pemilik' : 'pegawai',
    roleLabel: user.roleLabel ?? (user.role === 'owner' ? 'Pemilik' : 'Pegawai'),
    shift: user.shift ?? 'Shift Pagi',
  }
}

// POST /api/v1/auth/login
export async function login({ username, password }) {
  const { data } = await apiClient.post('/auth/login', {
    username,
    password,
  })

  const session = {
    token: data.token,
    user: toSessionUser(data.user),
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  return session
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.user?.role || !parsed?.token) return null
    return parsed
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function clearStoredSession() {
  localStorage.removeItem(STORAGE_KEY)
}
