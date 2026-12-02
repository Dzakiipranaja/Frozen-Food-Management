import { useState } from 'react'
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { Button, Card, Input } from '../../components/ui'
import { DEMO_ACCOUNTS } from '../../services/authService'
import { useLoginForm } from './useLoginForm'

const SUNBURST_BG =
  'repeating-conic-gradient(from 0deg at 50% 50%, #c8161d 0deg 10deg, #a60f17 10deg 20deg)'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const form = useLoginForm()

  const hasCredentialError = Boolean(form.authError)

  return (
    <div className="flex min-h-svh flex-col bg-canvas lg:flex-row">
      <section
        aria-label="Identitas Sindoe 135 Stok"
        className="flex flex-col items-center justify-center px-6 py-10 text-center text-white lg:w-1/2 lg:px-12"
        style={{ backgroundImage: SUNBURST_BG }}
      >
        <img
          src={logo}
          alt="Logo Sindoe 135"
          className="h-24 w-24 rounded-full border-2 border-brand-accent shadow-lg sm:h-32 sm:w-32"
        />
        <h1 className="mt-6 max-w-md text-3xl font-bold leading-10 tracking-[-0.5px] sm:text-[44px] sm:leading-[52px]">
          Catat sekali, stok selalu cocok.
        </h1>
        <p className="mt-3 text-sm font-medium text-white/90 sm:text-base">
          Sindoe 135 Stok • Frozen Food, Snack &amp; Beverage
        </p>
      </section>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-8 lg:w-1/2">
        <div className="w-full max-w-[448px]">
          <Card padding="p-6 sm:p-8" className="w-full">
            <header>
              <h2 className="text-2xl font-bold leading-8 text-ink">Masuk</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Gunakan akun yang diberikan Pemilik.
              </p>
            </header>

            <form noValidate onSubmit={form.handleSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                label="Username"
                name="username"
                autoComplete="username"
                placeholder="Masukkan username"
                value={form.username}
                onChange={form.handleUsernameChange}
                disabled={form.loading}
                error={form.fieldErrors.username}
                invalid={hasCredentialError}
              />

              <Input
                label="Kata sandi"
                name="password"
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan kata sandi"
                value={form.password}
                onChange={form.handlePasswordChange}
                disabled={form.loading}
                error={form.fieldErrors.password}
                invalid={hasCredentialError}
                rightSlot={
                  <button
                    type="button"
                    disabled={form.loading}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface-subtle active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                }
              />

              {hasCredentialError && (
                <div
                  role="alert"
                  className="-mt-1 flex items-center gap-2 text-sm font-medium text-danger"
                >
                  <AlertCircle size={16} aria-hidden="true" className="shrink-0" />
                  <span>{form.authError}</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={form.loading}
                loadingText="Memeriksa..."
                className="mt-2"
              >
                Masuk
              </Button>
            </form>

            <div className="mt-6 flex flex-col items-center gap-2 border-t border-line pt-5 text-center">
              <p className="text-xs text-ink-muted">Lupa kata sandi? Hubungi Pemilik.</p>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Kembali ke beranda</span>
              </Link>
            </div>
          </Card>

          <div className="mt-4 rounded-control border border-line bg-surface px-4 py-3 text-xs text-ink-muted">
            <p className="font-semibold text-ink-secondary">Akun demo untuk pengujian:</p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {DEMO_ACCOUNTS.map((acc) => (
                <li key={acc.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-ink">{acc.roleLabel}:</strong>{' '}
                    <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-ink">
                      {acc.username}
                    </code>
                  </span>
                  <span>
                    Sandi:{' '}
                    <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-ink">
                      {acc.demoPassword}
                    </code>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
