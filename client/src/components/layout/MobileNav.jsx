import { LogOut, Menu } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { Badge, Button, Modal } from '../ui'
import { getGroupedMenuByRole, getMobilePrimaryItems, ROLES } from '../../routes/menuConfig'
import { cn } from '../../utils/cn'

export default function MobileNav({
  user,
  alertCount = 0,
  drawerOpen,
  onOpenDrawer,
  onCloseDrawer,
  onLogout,
}) {
  const primaryItems = getMobilePrimaryItems(user.role)
  const groups = getGroupedMenuByRole(user.role)
  const showMoreButton = user.role === ROLES.PEMILIK

  return (
    <>
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-sm lg:hidden"
      >
        <ul
          className={cn(
            'grid h-16 items-stretch',
            showMoreButton ? 'grid-cols-5' : 'grid-cols-3',
          )}
        >
          {primaryItems.map((item) => {
            const Icon = item.icon
            const badgeValue = item.path === '/peringatan' ? alertCount : item.badgeCount
            return (
              <li key={item.path} className="min-w-0">
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative flex h-full flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
                      isActive ? 'text-brand' : 'text-ink-muted hover:text-ink',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand"
                        />
                      )}
                      <span className="relative">
                        <Icon size={20} aria-hidden="true" />
                        {badgeValue > 0 && (
                          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                            {badgeValue}
                          </span>
                        )}
                      </span>
                      <span className="max-w-full truncate">{item.shortLabel}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}

          {showMoreButton && (
            <li className="min-w-0">
              <button
                type="button"
                onClick={onOpenDrawer}
                className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold text-ink-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
              >
                <Menu size={20} aria-hidden="true" />
                <span>Menu</span>
              </button>
            </li>
          )}
        </ul>
      </nav>

      <Modal
        open={drawerOpen}
        onClose={onCloseDrawer}
        title="Menu Navigasi"
        variant="drawer"
        footer={
          <Button
            variant="secondary"
            fullWidth
            leftIcon={LogOut}
            onClick={() => {
              onCloseDrawer()
              onLogout()
            }}
          >
            Keluar
          </Button>
        }
      >
        <div className="mb-5 flex items-center gap-3 rounded-control border border-line bg-canvas p-3">
          <img src={logo} alt="Logo Sindoe 135" className="h-10 w-10 rounded-full" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{user.name}</p>
            <p className="truncate text-xs font-semibold text-ink-muted">
              {user.roleLabel} • {user.shift}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.4px] text-ink-muted">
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
                        onClick={onCloseDrawer}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                            isActive
                              ? 'bg-brand text-white shadow-sm'
                              : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon size={18} aria-hidden="true" className="shrink-0" />
                            <span className="flex-1 truncate">{item.label}</span>
                            {badgeValue > 0 && (
                              <Badge
                                tone="brand"
                                className={isActive ? 'bg-white text-brand' : ''}
                              >
                                {badgeValue}
                              </Badge>
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </Modal>
    </>
  )
}
