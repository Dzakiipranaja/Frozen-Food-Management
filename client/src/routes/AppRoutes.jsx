import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { Spinner } from '../components/ui'
import LandingPage from '../features/landing/LandingPage'
import LoginPage from '../features/auth/LoginPage'
import GuestRoute from './GuestRoute'
import { MENU_ITEMS, getRouteMeta } from './menuConfig'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

// Code-splitting per halaman agar bundle awal (Landing & Login) ringan di HP dan iPad.
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'))
const KasirPage = lazy(() => import('../features/kasir/KasirPage'))
const BarangMasukPage = lazy(() => import('../features/barang-masuk/BarangMasukPage'))
const StokPage = lazy(() => import('../features/stok/StokPage'))
const PeringatanPage = lazy(() => import('../features/peringatan/PeringatanPage'))
const RekomendasiPage = lazy(() => import('../features/rekomendasi/RekomendasiPage'))
const RiwayatPage = lazy(() => import('../features/riwayat/RiwayatPage'))
const KelolaProdukPage = lazy(() => import('../features/kelola-produk/KelolaProdukPage'))
const KelolaAkunPage = lazy(() => import('../features/kelola-akun/KelolaAkunPage'))
const PanduanPage = lazy(() => import('../features/panduan/PanduanPage'))
const AccessDeniedPage = lazy(() => import('../features/system/AccessDeniedPage'))
const NotFoundPage = lazy(() => import('../features/system/NotFoundPage'))
const UiKitPage = lazy(() => import('../features/ui-kit/UiKitPage'))

const IMPLEMENTED_PAGES = {
  '/dashboard': DashboardPage,
  '/kasir': KasirPage,
  '/barang-masuk': BarangMasukPage,
  '/stok': StokPage,
  '/peringatan': PeringatanPage,
  '/rekomendasi': RekomendasiPage,
  '/riwayat': RiwayatPage,
  '/kelola-produk': KelolaProdukPage,
  '/kelola-akun': KelolaAkunPage,
  '/panduan': PanduanPage,
}

const STATIC_TITLES = {
  '/': 'Sindoe 135 Stok — Frozen Food, Snack & Beverage',
  '/login': 'Masuk — Sindoe 135 Stok',
  '/kit': 'UI Kit — Sindoe 135 Stok',
  '/akses-ditolak': 'Akses Ditolak — Sindoe 135 Stok',
}

function DocumentTitleSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    const staticTitle = STATIC_TITLES[pathname]
    if (staticTitle) {
      document.title = staticTitle
      return
    }
    const meta = getRouteMeta(pathname)
    document.title = meta
      ? `${meta.label} — Sindoe 135 Stok`
      : 'Halaman Tidak Ditemukan — Sindoe 135 Stok'
  }, [pathname])

  return null
}

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-sm font-medium text-ink-muted"
    >
      <Spinner size={28} className="text-brand" label="Memuat halaman" />
      <span>Memuat halaman...</span>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <>
      <DocumentTitleSync />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />

          {import.meta.env.DEV && <Route path="/kit" element={<UiKitPage />} />}

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {MENU_ITEMS.map((item) => {
                const PageComponent = IMPLEMENTED_PAGES[item.path]
                return (
                  <Route
                    key={item.path}
                    path={item.path}
                    element={
                      <RoleRoute allowedRoles={item.roles}>
                        <PageComponent />
                      </RoleRoute>
                    }
                  />
                )
              })}
              <Route path="/akses-ditolak" element={<AccessDeniedPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}
