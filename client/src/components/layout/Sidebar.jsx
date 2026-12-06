import { NavLink, useLocation } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { Badge } from '../ui'
import { getGroupedMenuByRole, getRouteMeta, ROLES } from '../../routes/menuConfig'
import { cn } from '../../utils/cn'

export default function Sidebar({ user, alertCount = 0 }) {
  const { pathname } = useLocation()
  const groups = getGroupedMenuByRole(user.role)
  const routeMeta = getRouteMeta(pathname)

  return (
    <aside
      aria-label="Menu navigasi"
      className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex"
    >
      <div className="flex h-[72px] items-center gap-3 border-b border-line px-5">
        <img
          src={logo}
          alt="Logo Sindoe 135"
          className="h-10 w-10 shrink-0 rounded-full ring-2 ring-brand-accent/70"
        />
        <div className="min-w-0">
          <p className="truncate text-base font-bold leading-5 text-ink">Sindoe 135 Stok</p>
          <p className="truncate text-xs font-medium text-ink-muted">Frozen Food &amp; Snack</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.4px] text-ink-muted">
                {group.title}
              </p>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const badgeValue = item.path === '/peringatan' ? alertCount : item.badgeCount
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-semibold transition duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                            isActive
                              ? 'bg-brand-soft text-brand'
                              : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                          )
                        }
                      >
                        <Icon size={18} aria-hidden="true" className="shrink-0" />
                        <span className="flex-1 truncate">{item.label}</span>
                        {badgeValue > 0 && <Badge tone="brand">{badgeValue}</Badge>}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {user.role === ROLES.PEGAWAI && (
        <div className="border-t border-line p-4">
          <div className="rounded-control border border-line bg-canvas p-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              <p className="text-xs font-semibold text-ink">{user.shift} Aktif</p>
            </div>
            <p className="mt-1 text-xs leading-4 text-ink-muted">
              {routeMeta?.tip ?? 'Catat setiap penjualan dan kiriman barang satu kali saja.'}
            </p>
          </div>
        </div>
      )}
    </aside>
  )
}
