import { Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import LoginPage from '../features/auth/LoginPage'
import BarangMasukPage from '../features/barang-masuk/BarangMasukPage'
import KasirPage from '../features/kasir/KasirPage'
import LandingPage from '../features/landing/LandingPage'
import PanduanPage from '../features/panduan/PanduanPage'
import PeringatanPage from '../features/peringatan/PeringatanPage'
import StokPage from '../features/stok/StokPage'
import AccessDeniedPage from '../features/system/AccessDeniedPage'
import FeaturePlaceholderPage from '../features/system/FeaturePlaceholderPage'
import NotFoundPage from '../features/system/NotFoundPage'
import UiKitPage from '../features/ui-kit/UiKitPage'
import GuestRoute from './GuestRoute'
import { MENU_ITEMS } from './menuConfig'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

const IMPLEMENTED_PAGES = {
  '/kasir': KasirPage,
  '/barang-masuk': BarangMasukPage,
  '/stok': StokPage,
  '/peringatan': PeringatanPage,
  '/panduan': PanduanPage,
}

export default function AppRoutes() {
  return (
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
                    {PageComponent ? <PageComponent /> : <FeaturePlaceholderPage item={item} />}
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
  )
}
