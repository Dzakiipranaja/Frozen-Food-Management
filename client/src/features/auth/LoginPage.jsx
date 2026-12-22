import { useRef, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { Button, Card, Input } from '../../components/ui'
import { DEMO_ACCOUNTS } from '../../services/authService'
import { useLoginForm } from './useLoginForm'

const SUNBURST_BG =
  'repeating-conic-gradient(from 0deg at 50% 50%, #c8161d 0deg 10deg, #a60f17 10deg 20deg)'

const DOT_PATTERN_BG =
  'radial-gradient(circle at 85% 12%, rgba(200, 22, 29, 0.06), transparent 42%), radial-gradient(circle at 12% 88%, rgba(255, 199, 44, 0.10), transparent 40%), radial-gradient(#dfd6d1 1px, transparent 1px)'

const GLOW_DOT_PATTERN_BG = 'radial-gradient(rgba(200, 22, 29, 0.55) 1.5px, transparent 1.5px)'

const BRAND_HIGHLIGHTS = ['Kasir 1 ketukan', 'Pantau kedaluwarsa', 'Saran restock AI']

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [pointerActive, setPointerActive] = useState(false)
  const rightPaneRef = useRef(null)
  const form = useLoginForm()

  const hasCredentialError = Boolean(form.authError)

  const handlePointerMove = (e) => {
    const el = rightPaneRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
    if (!pointerActive) setPointerActive(true)
  }

  const handlePointerLeave = () => {
    setPointerActive(false)
  }

  return (
    <div className="flex min-h-svh flex-col bg-canvas lg:flex-row">
      <section
        aria-label="Identitas Sindoe 135 Stok"
        className="relative flex flex-col items-center justify-center overflow-hidden px-6 py-10 text-center text-white lg:w-[48%] lg:px-12"
        style={{ backgroundImage: SUNBURST_BG }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,199,44,0.22),transparent_55%)]"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="rounded-full p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.28)] ring-2 ring-brand-accent/80">
            <img
              src={logo}
              alt="Logo Sindoe 135"
              className="h-24 w-24 rounded-full sm:h-32 sm:w-32"
            />
          </div>

          <h1 className="mt-6 max-w-md text-3xl font-bold leading-10 tracking-[-0.5px] drop-shadow-sm sm:text-[42px] sm:leading-[50px]">
            Catat sekali, stok selalu cocok.
          </h1>
          <p className="mt-3 text-sm font-medium text-white/90 sm:text-base">
            Sindoe 135 Stok • Frozen Food, Snack &amp; Beverage
          </p>

          <ul className="mt-7 hidden flex-wrap items-center justify-center gap-2 sm:flex">
            {BRAND_HIGHLIGHTS.map((label) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
              >
                <CheckCircle2 size={14} aria-hidden="true" className="text-brand-accent" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main
        ref={rightPaneRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-8 sm:px-8 lg:w-[52%]"
        style={{
          backgroundImage: DOT_PATTERN_BG,
          backgroundSize: '100% 100%, 100% 100%, 24px 24px',
        }}
      >
        {/* Layer titik menyala lembut mengikuti kursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:hidden"
          style={{
            opacity: pointerActive ? 1 : 0,
            backgroundImage: GLOW_DOT_PATTERN_BG,
            backgroundSize: '24px 24px',
            WebkitMaskImage:
              'radial-gradient(210px circle at var(--mx, -999px) var(--my, -999px), black 0%, transparent 100%)',
            maskImage:
              'radial-gradient(210px circle at var(--mx, -999px) var(--my, -999px), black 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:hidden"
          style={{
            opacity: pointerActive ? 1 : 0,
            backgroundImage:
              'radial-gradient(240px circle at var(--mx, -999px) var(--my, -999px), rgba(200, 22, 29, 0.07), rgba(255, 199, 44, 0.05) 45%, transparent 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[460px]">
          <Card padding="p-0" className="w-full overflow-hidden shadow-lg">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-brand via-brand to-brand-accent"
            />

            <div className="p-6 sm:p-8">
              <header className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold leading-8 text-ink">Masuk</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Gunakan akun yang diberikan Pemilik.
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand">
                  <ShieldCheck size={20} aria-hidden="true" />
                </span>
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
                    className="-mt-1 flex items-center gap-2 rounded-control bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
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

                {form.loading && form.slowHint && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="rounded-control bg-info-soft px-3 py-2 text-center text-xs font-medium text-info"
                  >
                    Server sedang menyiapkan koneksi awal (cold start), mohon tunggu sebentar...
                  </p>
                )}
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
            </div>
          </Card>

          <div className="mt-4 rounded-card border border-line bg-surface/95 p-4 text-xs text-ink-muted shadow-sm backdrop-blur-sm">
            <p className="font-semibold text-ink-secondary">Akun demo untuk pengujian:</p>
            <ul className="mt-2 flex flex-col gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <li
                  key={acc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-canvas px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>
                      <strong className="text-ink">{acc.roleLabel}:</strong>{' '}
                      <code className="rounded bg-surface px-1.5 py-0.5 font-semibold text-ink">
                        {acc.username}
                      </code>
                    </span>
                    <span>
                      Sandi:{' '}
                      <code className="rounded bg-surface px-1.5 py-0.5 text-ink">
                        {acc.demoPassword}
                      </code>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={form.loading}
                    onClick={() => form.fillDemoCredentials(acc.username, acc.demoPassword)}
                    className="rounded-md bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand transition hover:bg-[#fadada] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                  >
                    Pakai
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
