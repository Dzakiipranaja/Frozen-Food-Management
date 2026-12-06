import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { DEFAULT_HOME_BY_ROLE, ROLES } from '../../routes/menuConfig'

export default function AccessDeniedPage() {
  const { user } = useAuth()
  const homePath = DEFAULT_HOME_BY_ROLE[user?.role] ?? '/kasir'
  const buttonLabel = user?.role === ROLES.PEMILIK ? 'Kembali ke Dashboard' : 'Kembali ke Kasir'

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-6">
      <Card padding="p-6 sm:p-8" className="w-full max-w-[448px] text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Lock size={30} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-bold leading-8 text-ink">
          Halaman ini khusus Pemilik
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Anda masuk sebagai Pegawai, jadi halaman ini tidak bisa dibuka. Jika perlu akses, hubungi
          Pemilik.
        </p>
        <div className="mt-6">
          <Link to={homePath}>
            <Button size="lg" fullWidth>
              {buttonLabel}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
