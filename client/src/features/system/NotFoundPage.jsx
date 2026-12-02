import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { DEFAULT_HOME_BY_ROLE } from '../../routes/menuConfig'

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth()
  const backPath = isAuthenticated ? (DEFAULT_HOME_BY_ROLE[user?.role] ?? '/kasir') : '/'
  const backLabel = isAuthenticated ? 'Kembali ke Aplikasi' : 'Kembali ke Beranda'

  return (
    <main className="flex min-h-svh items-center justify-center bg-canvas px-4 py-12">
      <Card padding="p-6 sm:p-8" className="w-full max-w-[448px] text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-subtle text-ink-muted">
          <Compass size={30} aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.4px] text-brand">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-bold leading-8 text-ink">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6">
          <Link to={backPath}>
            <Button size="lg" fullWidth>
              {backLabel}
            </Button>
          </Link>
        </div>
      </Card>
    </main>
  )
}
