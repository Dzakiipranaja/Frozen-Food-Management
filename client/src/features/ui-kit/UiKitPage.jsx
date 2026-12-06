import { useState } from 'react'
import { Eye, EyeOff, PackageOpen, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  ScrollReveal,
  Select,
  Skeleton,
  Spinner,
  Toast,
} from '../../components/ui'
import { useToast } from '../../hooks/useToast'
import { badgeSamples, brandColors, categoryOptions, semanticColors } from '../../data/kitData'
import ResetDemoDataControl from '../system/ResetDemoDataControl'
import { useKitForm } from './useKitForm'

function Section({ title, description, children }) {
  return (
    <ScrollReveal as="section" className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold leading-7">{title}</h2>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
      </div>
      {children}
    </ScrollReveal>
  )
}

function Swatch({ name, hex, style, className }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`h-10 w-10 shrink-0 rounded-control border border-line ${className ?? ''}`}
        style={style}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="text-xs uppercase text-ink-muted">{hex}</p>
      </div>
    </div>
  )
}

export default function UiKitPage() {
  const toast = useToast()
  const form = useKitForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [btnLoading, setBtnLoading] = useState(false)

  const simulateLoading = () => {
    setBtnLoading(true)
    setTimeout(() => {
      setBtnLoading(false)
      toast.success('Transaksi tersimpan. Stok sudah diperbarui.')
    }, 1500)
  }

  return (
    <PageContainer
      title="UI Kit"
      subtitle="Halaman sementara untuk meninjau komponen dan state-nya (Tahap 1)."
    >
      <Section title="Warna brand & netral" description="Design tokens dari Figma (@theme di index.css).">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {brandColors.map((c) => (
            <Swatch key={c.name} name={c.name} hex={c.hex} className={c.className} />
          ))}
        </div>
      </Section>

      <Section title="Warna semantik" description="Setiap warna beserta pasangan soft-nya.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {semanticColors.map((c) => (
            <Card key={c.name} padding="p-4" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{c.name}</p>
                <Badge tone={c.tone}>{c.note}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Swatch name="Utama" hex={c.main} style={{ backgroundColor: c.main }} />
                <Swatch name="Soft" hex={c.soft} style={{ backgroundColor: c.soft }} />
              </div>
              <div
                className="rounded-control px-3 py-2 text-sm font-semibold"
                style={{ backgroundColor: c.soft, color: c.main }}
              >
                Contoh teks {c.name.toLowerCase()} di atas latar soft
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Tipografi" description="Plus Jakarta Sans (self-hosted), fallback sans-serif.">
        <Card className="flex flex-col gap-2">
          <p className="text-[32px] font-bold leading-10 tracking-[-0.25px]">Heading 32 / Bold</p>
          <p className="text-2xl font-bold leading-8">Judul halaman 24 / Bold</p>
          <p className="text-xl font-semibold leading-7">Judul panel 20 / SemiBold</p>
          <p className="text-base leading-6">Teks isi 16 / Regular — Catat sekali, stok selalu cocok.</p>
          <p className="text-sm leading-5 text-ink-muted">Teks kecil 14 / Regular untuk tabel dan label.</p>
          <p className="text-xs font-semibold tracking-[0.2px] text-ink-muted">CAPTION 12 / SEMIBOLD</p>
        </Card>
      </Section>

      <Section title="Button" description="Hover, active (menekan halus), focus-visible (ring), loading, disabled.">
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="soft" leftIcon={Plus}>
              Soft
            </Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" leftIcon={Trash2}>
              Danger
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small 40</Button>
            <Button size="md">Medium 48</Button>
            <Button size="lg">Large 56</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>Disabled</Button>
            <Button loading loadingText="Memeriksa...">
              Masuk
            </Button>
            <Button loading={btnLoading} loadingText="Menyimpan..." onClick={simulateLoading}>
              Simpan Transaksi (coba klik)
            </Button>
          </div>
          <Button size="lg" fullWidth leftIcon={ShoppingCart}>
            Lebar penuh 56px
          </Button>
        </Card>
      </Section>

      <Section title="Input & Select" description="Normal, error validasi, disabled. Coba kirim form kosong.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="flex flex-col gap-4">
            <Input label="Username" placeholder="Masukkan username" />
            <Input
              label="Kata sandi"
              type={showPass ? 'text' : 'password'}
              placeholder="Masukkan kata sandi"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface-subtle active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              }
            />
            <Input
              label="Username"
              defaultValue="rina.kasir"
              error="Username atau kata sandi salah. Coba lagi."
            />
            <Input label="Disabled" defaultValue="Memeriksa..." disabled />
            <Select label="Kategori" options={categoryOptions} defaultValue="nugget" />
          </Card>

          <Card as="form" noValidate onSubmit={form.submit(() => toast.success('Produk tersimpan.'))} className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold">Form dengan validasi</h3>
            <Input
              label="Nama produk"
              required
              value={form.values.nama}
              onChange={form.setField('nama')}
              error={form.errors.nama}
              placeholder="Contoh: Nugget Ayam 500g"
            />
            <Input
              label="Jumlah"
              required
              type="number"
              value={form.values.jumlah}
              onChange={form.setField('jumlah')}
              error={form.errors.jumlah}
              hint="Masukkan jumlah lebih dari 0"
            />
            <Select
              label="Kategori"
              required
              placeholder="Pilih kategori"
              options={categoryOptions}
              value={form.values.kategori}
              onChange={form.setField('kategori')}
              error={form.errors.kategori}
            />
            <Button type="submit" size="lg" loading={form.submitting} loadingText="Menyimpan...">
              Simpan Produk
            </Button>
          </Card>
        </div>
      </Section>

      <Section title="Card" description="Arahkan kursor ke kartu interaktif: naik 2px + bayangan lembut.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card interactive>
            <p className="font-semibold">Interactive</p>
            <p className="text-sm text-ink-muted">Hover untuk terangkat.</p>
          </Card>
          <Card>
            <p className="font-semibold">Default</p>
            <p className="text-sm text-ink-muted">Tanpa efek hover.</p>
          </Card>
          <Card tone="info">
            <p className="font-semibold text-info">Info / Saran AI</p>
            <p className="text-sm text-ink-secondary">Latar ice-blue.</p>
          </Card>
          <Card tone="warning">
            <p className="font-semibold text-warning">Peringatan</p>
            <p className="text-sm text-ink-secondary">Latar kuning lembut.</p>
          </Card>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-2">
          {badgeSamples.map((b) => (
            <Badge key={b.label} tone={b.tone}>
              {b.label}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Toast" description="Sukses, gagal, peringatan, info. Tombol di bawah memunculkan toast nyata.">
        <div className="grid gap-3 lg:grid-cols-2">
          <Toast variant="success" message="Transaksi tersimpan. Stok sudah diperbarui." />
          <Toast variant="error" message="Username atau kata sandi salah. Coba lagi." />
          <Toast variant="warning" message="Stok Sosis Sapi hanya tersisa 6." />
          <Toast variant="info" message="Ringkasan saran AI sedang disusun." />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" onClick={() => toast.success('Barang masuk tersimpan. Stok bertambah.')}>
            Toast sukses
          </Button>
          <Button variant="secondary" size="sm" onClick={() => toast.error('Gagal menyimpan. Periksa koneksi lalu coba lagi.')}>
            Toast gagal
          </Button>
        </div>
      </Section>

      <Section title="Spinner & Skeleton" description="Indikator sedang diproses / memuat.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="flex items-center gap-6">
            <Spinner size={16} />
            <Spinner size={24} className="text-brand" />
            <Spinner size={32} className="text-info" />
            <span className="text-sm text-ink-muted">Menyusun ringkasan...</span>
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" className="h-10 w-10" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton variant="text" className="w-1/2" />
                <Skeleton variant="text" className="w-1/3" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
          </Card>
        </div>
      </Section>

      <Section title="EmptyState">
        <EmptyState
          icon={ShoppingCart}
          title="Keranjang masih kosong"
          description="Pilih produk di kiri untuk menambahkannya ke keranjang."
          action={<Button variant="soft" size="sm">Lihat produk</Button>}
        />
      </Section>

      <Section title="Modal & Drawer" description="Tutup lewat Escape, klik latar, atau tombol tutup.">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setModalOpen(true)}>
            Buka modal
          </Button>
          <Button variant="secondary" leftIcon={PackageOpen} onClick={() => setDrawerOpen(true)}>
            Buka drawer kanan
          </Button>
        </div>
      </Section>

      <Section title="ScrollReveal" description="Setiap bagian di halaman ini muncul dengan fade-in + slide-up saat di-scroll.">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 120, 240].map((d, i) => (
            <ScrollReveal key={d} delay={d}>
              <Card interactive>
                <p className="font-semibold">Kartu {i + 1}</p>
                <p className="text-sm text-ink-muted">Delay {d} ms.</p>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </Section>

      <Section
        title="Data Demo Lokal"
        description="Utilitas untuk mengembalikan stok produk, transaksi Kasir, dan catatan Barang Masuk ke kondisi awal."
      >
        <Card padding="p-5" className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-ink-secondary">
            Gunakan tombol ini jika ingin mengulang demo Kasir dan Barang Masuk dari stok awal.
          </p>
          <ResetDemoDataControl />
        </Card>
      </Section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nonaktifkan Cireng Isi Ayam 500g?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setModalOpen(false)
                toast.success('Produk dinonaktifkan.')
              }}
            >
              Nonaktifkan
            </Button>
          </>
        }
      >
        <p className="text-ink-secondary">Produk tidak muncul di Kasir, riwayat tetap tersimpan.</p>
      </Modal>

      <Modal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Tambah Produk"
        variant="drawer"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Batal
            </Button>
            <Button onClick={() => setDrawerOpen(false)}>Simpan Produk</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input label="Nama produk" placeholder="Contoh: Otak-Otak Ikan 500g" />
          <Select label="Kategori" options={categoryOptions} defaultValue="seafood" />
          <Input label="Harga jual (Rp)" type="number" defaultValue="0" error="Harga harus lebih dari 0" />
        </div>
      </Modal>
    </PageContainer>
  )
}
