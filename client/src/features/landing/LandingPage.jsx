import { useEffect, useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { Badge, Button, Card, ScrollReveal } from '../../components/ui'
import {
  AUDIENCE_ROLES,
  FEATURES,
  LANDING_NAV_LINKS,
  PROBLEMS,
  WORKFLOW_STEPS,
} from '../../data/landingData'
import { warmUpServer } from '../../services/apiClient'
import HeroMockup from './HeroMockup'

const HERO_PATTERN_BG =
  'radial-gradient(circle at 12% 18%, rgba(200, 22, 29, 0.06), transparent 38%), radial-gradient(circle at 88% 82%, rgba(255, 199, 44, 0.10), transparent 36%), radial-gradient(#e4dbd6 1px, transparent 1px)'

const SUNBURST_CTA_BG =
  'repeating-conic-gradient(from 0deg at 50% 50%, #c8161d 0deg 10deg, #ab1018 10deg 20deg)'

const HERO_POINTS = [
  'Stok otomatis berkurang',
  'Peringatan H-14 kedaluwarsa',
  'Bisa di HP, iPad & Laptop',
]

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Bangunkan server Render lebih awal sejak pengguna membuka Landing Page.
  useEffect(() => {
    warmUpServer()
  }, [])

  const handleAnchorClick = (e, href) => {
    const target = document.querySelector(href)
    if (!target) return
    e.preventDefault()
    setMobileMenuOpen(false)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
    window.history.replaceState(null, '', href)
  }

  return (
    <div className="min-h-svh overflow-x-clip bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:h-20 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <img
              src={logo}
              alt="Logo Sindoe 135"
              className="h-10 w-10 rounded-full ring-2 ring-brand-accent/70"
            />
            <span className="text-lg font-bold tracking-tight text-ink">Sindoe 135 Stok</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
            {LANDING_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="text-base font-semibold text-ink-muted transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden sm:inline-flex">
              <Button size="md">Masuk</Button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-control border border-line text-ink transition hover:bg-surface-subtle md:hidden"
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-line bg-surface px-4 py-4 md:hidden">
            <nav aria-label="Navigasi mobile" className="flex flex-col gap-2">
              {LANDING_NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className="rounded-control px-3 py-2.5 text-base font-semibold text-ink-secondary transition hover:bg-surface-subtle hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="mt-2">
                <Button fullWidth>Masuk ke Aplikasi</Button>
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section
          className="py-10 sm:py-14 lg:py-16"
          style={{
            backgroundImage: HERO_PATTERN_BG,
            backgroundSize: '100% 100%, 100% 100%, 24px 24px',
          }}
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col items-start gap-5 lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1 text-xs font-semibold tracking-[0.2px] text-brand-hover">
                  <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                  Frozen Food, Snack &amp; Beverage
                </span>
                <h1 className="text-[32px] font-bold leading-10 tracking-[-0.5px] text-ink sm:text-[44px] sm:leading-[52px]">
                  Stok rapi, barang tidak kedaluwarsa, pesanan tepat.
                </h1>
                <p className="text-base leading-7 text-ink-muted sm:text-lg">
                  Catat penjualan dan barang masuk cukup sekali. Stok berkurang otomatis, peringatan
                  muncul sendiri.
                </p>
                <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button size="lg" fullWidth>
                      Masuk ke Aplikasi
                      <ArrowRight size={18} aria-hidden="true" />
                    </Button>
                  </Link>
                  <a
                    href="#cara-kerja"
                    onClick={(e) => handleAnchorClick(e, '#cara-kerja')}
                    className="w-full sm:w-auto"
                  >
                    <Button variant="secondary" size="lg" fullWidth>
                      Lihat Cara Kerja
                    </Button>
                  </a>
                </div>

                <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-ink-secondary">
                  {HERO_POINTS.map((point) => (
                    <li key={point} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 size={15} aria-hidden="true" className="text-success" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pb-2 lg:col-span-7 lg:pb-4">
                <HeroMockup />
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section
          id="masalah"
          className="scroll-mt-[72px] border-y border-line bg-surface py-12 sm:scroll-mt-20 sm:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Kenapa aplikasi ini dibuat
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Masalah yang kami selesaikan
              </h2>
              <p className="mt-3 text-base text-ink-muted">
                Dirancang dari kebiasaan kerja harian di toko frozen food agar catatan kasir dan isi
                freezer selalu sama.
              </p>
            </ScrollReveal>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {PROBLEMS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <ScrollReveal key={item.title} delay={idx * 80}>
                    <Card
                      tone="subtle"
                      interactive
                      className="flex h-full flex-col gap-4 border-line transition-colors hover:border-brand/35"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-control bg-brand-soft text-brand">
                          <Icon size={24} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-bold text-ink-muted/60">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold leading-6 text-ink">{item.title}</h3>
                      <p className="text-sm leading-6 text-ink-muted">{item.description}</p>
                    </Card>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        <section id="fitur" className="scroll-mt-[72px] py-12 sm:scroll-mt-20 sm:py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Lengkap untuk operasional toko
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Fitur
              </h2>
              <p className="mt-3 text-base text-ink-muted">
                Enam fitur inti yang dipakai Pegawai di meja kasir dan Pemilik untuk memantau stok
                serta pesanan.
              </p>
            </ScrollReveal>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((item, idx) => {
                const Icon = item.icon
                return (
                  <ScrollReveal key={item.title} delay={(idx % 3) * 80}>
                    <Card
                      interactive
                      className="flex h-full flex-col gap-3 border-line transition-colors hover:border-brand/35"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-control bg-brand-soft text-brand">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <h3 className="text-lg font-semibold leading-6 text-ink">{item.title}</h3>
                      <p className="text-sm leading-6 text-ink-muted">{item.description}</p>
                      {item.badge && (
                        <div className="mt-auto pt-1">
                          <Badge tone="info">{item.badge}</Badge>
                        </div>
                      )}
                    </Card>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="scroll-mt-[72px] border-y border-line bg-surface py-12 sm:scroll-mt-20 sm:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Alur harian toko
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Cara Kerja
              </h2>
            </ScrollReveal>

            <div className="relative mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-12 right-12 top-10 hidden border-t-2 border-dashed border-brand/25 lg:block"
              />
              {WORKFLOW_STEPS.map((item, idx) => (
                <ScrollReveal key={item.step} delay={idx * 80} className="relative z-10">
                  <Card
                    tone="subtle"
                    interactive
                    className="flex h-full flex-col gap-3 border-line transition-colors hover:border-brand/35"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white shadow-sm ring-4 ring-surface">
                      {item.step}
                    </span>
                    <h3 className="text-base font-bold leading-6 text-ink">{item.title}</h3>
                    <p className="text-sm leading-6 text-ink-muted">{item.description}</p>
                  </Card>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section id="untuk-siapa" className="scroll-mt-[72px] py-12 sm:scroll-mt-20 sm:py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Dua peran, satu alur
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Untuk Siapa
              </h2>
            </ScrollReveal>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {AUDIENCE_ROLES.map((item, idx) => (
                <ScrollReveal key={item.role} delay={idx * 100}>
                  <Card
                    interactive
                    className={
                      item.highlighted
                        ? 'flex h-full flex-col gap-4 border-brand shadow-md'
                        : 'flex h-full flex-col gap-4'
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-bold text-ink">{item.role}</h3>
                        <p className="mt-1 text-sm text-ink-muted">{item.subtitle}</p>
                      </div>
                      {item.highlighted && <Badge tone="brand">Akses Penuh</Badge>}
                    </div>
                    <ul className="flex flex-col gap-2.5">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-ink-secondary"
                        >
                          <Check
                            size={18}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-success"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section
          className="relative overflow-hidden py-12 text-white sm:py-16"
          style={{ backgroundImage: SUNBURST_CTA_BG }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_50%,rgba(255,199,44,0.18),transparent_50%)]"
          />
          <ScrollReveal className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-2xl font-bold leading-8 sm:text-[32px] sm:leading-10">
                Siap merapikan stok?
              </h2>
              <p className="mt-2 text-base text-white/90">
                Masuk dengan akun toko Anda untuk mulai mencatat hari ini.
              </p>
            </div>
            <Link to="/login" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="border-white bg-white text-brand shadow-md hover:bg-brand-soft"
              >
                Masuk
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </Link>
          </ScrollReveal>
        </section>
      </main>

      <footer className="border-t border-line bg-surface py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="Logo Sindoe 135" className="h-9 w-9 rounded-full" />
            <div>
              <p className="text-sm font-bold text-ink">Sindoe 135 Stok</p>
              <p className="text-xs text-ink-muted">@sindoe135</p>
            </div>
          </div>
          <p className="text-xs text-ink-muted">Prototype Capstone Asah 2026</p>
        </div>
      </footer>
    </div>
  )
}
