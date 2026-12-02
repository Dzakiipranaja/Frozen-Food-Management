import { ROLES } from '../routes/menuConfig'

const STORAGE_KEY = 'sindoe_135_session'

// Kredensial akun demo untuk pengujian lokal sebelum backend /api/v1/auth/login aktif.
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
  },
]

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock login; nanti diganti POST /api/v1/auth/login lewat apiClient.
export async function login({ username, password }) {
  await delay(650)

  const normalized = username.trim().toLowerCase()
  const matched = DEMO_ACCOUNTS.find(
    (acc) => acc.username.toLowerCase() === normalized && acc.demoPassword === password,
  )

  if (!matched) {
    throw new Error('Username atau kata sandi salah. Coba lagi.')
  }

  const session = {
    token: `mock-token-${matched.id}-${Date.now()}`,
    user: {
      id: matched.id,
      username: matched.username,
      name: matched.name,
      initials: matched.initials,
      role: matched.role,
      roleLabel: matched.roleLabel,
      shift: matched.shift,
    },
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
