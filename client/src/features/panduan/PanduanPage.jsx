import { useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  PackagePlus,
  ShoppingCart,
  Sparkles,
} from 'lucide-react'
import { Card } from '../../components/ui'
import { CORE_GUIDES, FAQ_ITEMS, OWNER_GUIDES } from '../../data/panduanData'
import { useAuth } from '../../hooks/useAuth'
import { ROLES } from '../../routes/menuConfig'
import { cn } from '../../utils/cn'
import ResetDemoDataControl from '../system/ResetDemoDataControl'

const GUIDE_ICONS = {
  penjualan: ShoppingCart,
  'barang-masuk': PackagePlus,
  peringatan: AlertTriangle,
  rekomendasi: Sparkles,
}

function KasirMiniPreview() {
  return (
    <div
      aria-hidden="true"
      className="rounded-control border border-line bg-canvas p-3 text-xs"
    >
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-md border border-brand bg-surface p-2">
          <p className="truncate font-semibold text-ink">Nugget Ayam 500g</p>
          <p className="mt-0.5 font-bold text-brand">Rp 38.000</p>
        </div>
        <div className="rounded-md border border-line bg-surface p-2">
          <p className="truncate font-semibold text-ink">Es Teh Susu 250ml</p>
          <p className="mt-0.5 font-semibold text-ink-muted">Rp 7.000</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface px-2.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-surface-subtle font-bold text-ink">
            &minus;
          </span>
          <span className="px-1 font-bold text-ink">2</span>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-surface-subtle font-bold text-ink">
            +
          </span>
          <span className="ml-1 rounded-full bg-surface-subtle px-2 py-0.5 font-semibold text-ink-secondary">
            Tunai
          </span>
        </div>
        <span className="rounded-md bg-brand px-2.5 py-1 font-semibold text-white">
          Simpan Transaksi
        </span>
      </div>
    </div>
  )
}

function BarangMasukMiniPreview() {
  return (
    <div
      aria-hidden="true"
      className="rounded-control border border-line bg-canvas p-3 text-xs"
    >
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-md border border-line bg-surface p-2">
          <p className="text-[10px] text-ink-muted">Produk</p>
          <p className="truncate font-semibold text-ink">Cireng Isi 500g</p>
        </div>
        <div className="rounded-md border border-line bg-surface p-2">
          <p className="text-[10px] text-ink-muted">Jumlah</p>
          <p className="font-semibold text-ink">12 pak</p>
        </div>
        <div className="rounded-md border border-brand bg-surface p-2">
          <p className="text-[10px] font-semibold text-brand">Kedaluwarsa *</p>
          <p className="truncate font-semibold text-ink">15/06/2027</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface px-2.5 py-2">
        <span className="text-ink-muted">1 barang siap masuk stok</span>
        <span className="rounded-md bg-brand px-2.5 py-1 font-semibold text-white">
          Simpan Barang Masuk
        </span>
      </div>
    </div>
  )
}

function GuideCard({ guide }) {
  const Icon = GUIDE_ICONS[guide.id] ?? BookOpen

  return (
    <Card padding="p-5 sm:p-6" className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-control',
            guide.iconBg,
          )}
        >
          <Icon size={18} aria-hidden="true" />
        </span>
        <h3 className="text-base font-semibold text-ink sm:text-lg">{guide.title}</h3>
      </div>

      {guide.previewType === 'kasir' && <KasirMiniPreview />}
      {guide.previewType === 'barang-masuk' && <BarangMasukMiniPreview />}

      <ol className="flex flex-col gap-4">
        {guide.steps.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{step.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

export default function PanduanPage() {
  const { user } = useAuth()
  const isOwner = user?.role === ROLES.PEMILIK
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id)

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-ink sm:text-2xl">
          Panduan singkat. Cukup 3 langkah.
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Ikuti langkah di bawah ini setiap kali melayani pembeli atau menerima kiriman barang
          dari distributor.
        </p>
      </div>

      {/* Kartu panduan utama (Pegawai & Pemilik) */}
      <section aria-label="Panduan operasional harian" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {CORE_GUIDES.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
      </section>

      {/* Dua kartu tambahan khusus Pemilik */}
      {isOwner && (
        <section aria-label="Panduan khusus Pemilik" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {OWNER_GUIDES.map((guide) => (
            <GuideCard key={guide.id} guide={guide} />
          ))}
        </section>
      )}

      {/* Accordion Pertanyaan Umum */}
      <Card padding="p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <BookOpen size={18} aria-hidden="true" className="text-brand" />
          <h2 className="text-lg font-semibold text-ink">Pertanyaan Umum</h2>
        </div>

        <div className="divide-y divide-line">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id
            const panelId = `faq-panel-${item.id}`
            const buttonId = `faq-btn-${item.id}`
            return (
              <div key={item.id} className="py-1">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(item.id)}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-sm font-semibold text-ink transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0 text-ink-muted transition-transform duration-150',
                        isOpen && 'rotate-180 text-brand',
                      )}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-4 pr-6 text-sm leading-6 text-ink-secondary"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Kontrol Reset Data Demo (tetap tidak mencolok di bagian bawah Panduan) */}
      <Card
        tone="subtle"
        padding="p-4 sm:p-5"
        className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <p className="text-sm font-semibold text-ink">Pengaturan Data Demo</p>
          <p className="text-xs text-ink-muted">
            Kembalikan katalog produk, transaksi Kasir, dan catatan Barang Masuk ke data awal untuk
            mengulang pengujian.
          </p>
        </div>
        <ResetDemoDataControl />
      </Card>
    </div>
  )
}
