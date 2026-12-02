import { Bell, LogOut, Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../ui'
import { ROLES } from '../../routes/menuConfig'
import { formatTanggalPanjang } from '../../utils/format'

export default function Topbar({ title, user, alertCount = 7, onOpenMobileMenu, onLogout }) {
  const todayLabel = formatTanggalPanjang(new Date())

  return (
    <header className="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line text-ink transition hover:bg-surface-subtle active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <h1 className="truncate text-lg font-bold leading-7 text-ink sm:text-2xl sm:leading-8">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden text-sm text-ink-muted xl:inline">{todayLabel}</span>

        <Badge tone="info" className="hidden sm:inline-flex">
          {user.shift}
        </Badge>

        {user.role === ROLES.PEMILIK && (
          <Link
            to="/peringatan"
            aria-label={`${alertCount} peringatan aktif`}
            className="relative flex h-10 w-10 items-center justify-center rounded-control text-ink-secondary transition hover:bg-surface-subtle hover:text-ink active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Bell size={20} aria-hidden="true" />
            {alertCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white">
                {alertCount}
              </span>
            )}
          </Link>
        )}

        <div className="flex items-center gap-2 border-l border-line pl-2 sm:gap-3 sm:pl-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand"
            >
              {user.initials}
            </span>
            <div className="hidden leading-tight md:block">
              <p className="text-sm font-semibold text-ink">{user.name}</p>
              <p className="text-xs font-semibold text-ink-muted">{user.roleLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar dari akun"
            className="inline-flex h-10 items-center gap-1.5 rounded-control px-2.5 text-sm font-semibold text-ink-secondary transition hover:bg-surface-subtle hover:text-danger active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <LogOut size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  )
}
