import { useState } from 'react'
import { ArrowRight, Check, Menu, X } from 'lucide-react'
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
import HeroMockup from './HeroMockup'

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
                className="text-base font-semibold text-ink-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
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
                  onClick={() => setMobileMenuOpen(false)}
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
        <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-20">
          <ScrollReveal className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-start gap-5 lg:col-span-5">
              <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold tracking-[0.2px] text-brand-hover">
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
                  </Button>
                </Link>
                <a href="#cara-kerja" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" fullWidth>
                    Lihat Cara Kerja
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroMockup />
            </div>
          </ScrollReveal>
        </section>

        <section id="masalah" className="border-y border-line bg-surface py-14 sm:py-20">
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

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PROBLEMS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <ScrollReveal key={item.title} delay={idx * 80}>
                    <Card tone="subtle" interactive className="flex h-full flex-col gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-control bg-brand-soft text-brand">
                        <Icon size={24} aria-hidden="true" />
                      </span>
                      <h3 className="text-lg font-semibold leading-6 text-ink">{item.title}</h3>
                      <p className="text-sm leading-6 text-ink-muted">{item.description}</p>
                    </Card>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        <section id="fitur" className="py-14 sm:py-20">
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

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((item, idx) => {
                const Icon = item.icon
                return (
                  <ScrollReveal key={item.title} delay={(idx % 3) * 80}>
                    <Card interactive className="flex h-full flex-col gap-3">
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

        <section id="cara-kerja" className="border-y border-line bg-surface py-14 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Alur harian toko
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Cara Kerja
              </h2>
            </ScrollReveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item, idx) => (
                <ScrollReveal key={item.step} delay={idx * 80}>
                  <Card tone="subtle" interactive className="flex h-full flex-col gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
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

        <section id="untuk-siapa" className="py-14 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2px] text-brand">
                Dua peran, satu alur
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-8 tracking-[-0.25px] text-ink sm:text-[32px] sm:leading-10">
                Untuk Siapa
              </h2>
            </ScrollReveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {AUDIENCE_ROLES.map((item, idx) => (
                <ScrollReveal key={item.role} delay={idx * 100}>
                  <Card
                    interactive
                    className={
                      item.highlighted
                        ? 'flex h-full flex-col gap-4 border-brand'
                        : 'flex h-full flex-col gap-4'
                    }
                  >
                    <div>
                      <h3 className="text-2xl font-bold text-ink">{item.role}</h3>
                      <p className="mt-1 text-sm text-ink-muted">{item.subtitle}</p>
                    </div>
                    <ul className="flex flex-col gap-2.5">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-ink-secondary">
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

        <section className="bg-brand py-12 text-white sm:py-16">
          <ScrollReveal className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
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
                className="border-white bg-white text-brand hover:bg-brand-soft"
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
