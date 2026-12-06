import {
  AlertTriangle,
  BookOpen,
  Boxes,
  History,
  LayoutDashboard,
  Package,
  PackagePlus,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react'

export const ROLES = {
  PEGAWAI: 'pegawai',
  PEMILIK: 'pemilik',
}

export const DEFAULT_HOME_BY_ROLE = {
  [ROLES.PEGAWAI]: '/kasir',
  [ROLES.PEMILIK]: '/dashboard',
}

// Satu sumber kebenaran menu untuk Sidebar, MobileNav, Topbar, dan RoleRoute.
export const MENU_ITEMS = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    icon: LayoutDashboard,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'UTAMA',
    mobilePrimaryOwner: true,
    description: 'Ringkasan stok, penjualan, dan saran pesanan mingguan.',
  },
  {
    path: '/kasir',
    label: 'Kasir',
    shortLabel: 'Kasir',
    icon: ShoppingCart,
    roles: [ROLES.PEGAWAI, ROLES.PEMILIK],
    ownerGroup: 'UTAMA',
    staffGroup: 'MENU TOKO',
    mobilePrimaryOwner: true,
    tip: 'Stok berkurang otomatis tiap simpan transaksi.',
    description: 'Catat penjualan pembeli dan kurangi stok otomatis.',
  },
  {
    path: '/barang-masuk',
    label: 'Barang Masuk',
    shortLabel: 'Masuk',
    icon: PackagePlus,
    roles: [ROLES.PEGAWAI, ROLES.PEMILIK],
    ownerGroup: 'UTAMA',
    staffGroup: 'MENU TOKO',
    mobilePrimaryOwner: true,
    tip: 'Catat tanggal kedaluwarsa tiap kiriman supplier.',
    description: 'Input barang datang dari distributor beserta tanggal kedaluwarsa.',
  },
  {
    path: '/stok',
    label: 'Stok',
    shortLabel: 'Stok',
    icon: Boxes,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'PANTAU',
    description: 'Pantau jumlah stok, rincian batch, dan sesuaikan stok freezer.',
  },
  {
    path: '/peringatan',
    label: 'Peringatan',
    shortLabel: 'Peringatan',
    icon: AlertTriangle,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'PANTAU',
    mobilePrimaryOwner: true,
    badgeCount: 7,
    description: 'Daftar produk menipis, habis, dan mendekati kedaluwarsa.',
  },
  {
    path: '/rekomendasi',
    label: 'Rekomendasi Restock',
    shortLabel: 'Restock',
    icon: Sparkles,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'PANTAU',
    description: 'Saran pesanan mingguan berbasis data penjualan dan ringkasan AI.',
  },
  {
    path: '/riwayat',
    label: 'Riwayat Transaksi',
    shortLabel: 'Riwayat',
    icon: History,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'PANTAU',
    description: 'Log penjualan kasir dan barang masuk lintas shift.',
  },
  {
    path: '/kelola-produk',
    label: 'Kelola Produk',
    shortLabel: 'Produk',
    icon: Package,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'KELOLA',
    description: 'Atur katalog produk, harga jual, dan batas stok minimum.',
  },
  {
    path: '/kelola-akun',
    label: 'Kelola Akun Pegawai',
    shortLabel: 'Akun',
    icon: Users,
    roles: [ROLES.PEMILIK],
    ownerGroup: 'KELOLA',
    description: 'Atur akun akses pegawai shift pagi dan shift sore.',
  },
  {
    path: '/panduan',
    label: 'Panduan',
    shortLabel: 'Panduan',
    icon: BookOpen,
    roles: [ROLES.PEGAWAI, ROLES.PEMILIK],
    ownerGroup: 'BANTUAN',
    staffGroup: 'MENU TOKO',
    tip: 'Catat setiap penjualan dan kiriman barang satu kali saja.',
    description: 'Langkah singkat 3 tahap untuk operasional harian toko.',
  },
]

export function getMenuItemsByRole(role) {
  return MENU_ITEMS.filter((item) => item.roles.includes(role))
}

export function getGroupedMenuByRole(role) {
  const items = getMenuItemsByRole(role)
  const groups = new Map()
  for (const item of items) {
    const groupName = role === ROLES.PEMILIK ? item.ownerGroup : item.staffGroup
    if (!groups.has(groupName)) groups.set(groupName, [])
    groups.get(groupName).push(item)
  }
  return Array.from(groups.entries()).map(([title, entries]) => ({ title, items: entries }))
}

export function getMobilePrimaryItems(role) {
  if (role === ROLES.PEGAWAI) return getMenuItemsByRole(role)
  return MENU_ITEMS.filter((item) => item.mobilePrimaryOwner)
}

export function getRouteMeta(pathname) {
  if (pathname === '/akses-ditolak') {
    return {
      path: '/akses-ditolak',
      label: 'Akses Ditolak',
      tip: 'Catat setiap penjualan dan kiriman barang satu kali saja.',
    }
  }
  return MENU_ITEMS.find((item) => item.path === pathname) ?? null
}
