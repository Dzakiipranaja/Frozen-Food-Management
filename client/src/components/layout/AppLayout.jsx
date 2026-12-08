import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { getRouteMeta } from '../../routes/menuConfig'
import MobileNav from './MobileNav'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const { alerts } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const routeMeta = getRouteMeta(pathname)
  const pageTitle = routeMeta?.label ?? 'Sindoe 135 Stok'
  const alertCount = alerts.totalCount

  const handleLogout = () => {
    logout()
    toast.info('Anda telah keluar dari akun.')
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh overflow-x-clip bg-canvas bg-[radial-gradient(ellipse_at_top_right,rgba(200,22,29,0.035),transparent_48%),radial-gradient(ellipse_at_bottom_left,rgba(255,199,44,0.05),transparent_42%)]">
      <Sidebar user={user} alertCount={alertCount} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={pageTitle}
          user={user}
          alertCount={alertCount}
          onOpenMobileMenu={() => setDrawerOpen(true)}
          onLogout={handleLogout}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-6 lg:px-8 lg:py-6 lg:pb-8">
          <div key={pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav
        user={user}
        alertCount={alertCount}
        drawerOpen={drawerOpen}
        onOpenDrawer={() => setDrawerOpen(true)}
        onCloseDrawer={() => setDrawerOpen(false)}
        onLogout={handleLogout}
      />
    </div>
  )
}
