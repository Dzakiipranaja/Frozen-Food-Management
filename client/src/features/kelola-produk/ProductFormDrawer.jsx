import { Minus, Plus } from 'lucide-react'
import { Button, Input, Modal, Select } from '../../components/ui'
import { PRODUCT_CATEGORIES } from '../../data/products'
import { PRODUCT_UNITS } from './useKelolaProduk'

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.filter((c) => c !== 'Semua').map((c) => ({
  value: c,
  label: c,
}))

const UNIT_OPTIONS = PRODUCT_UNITS.map((u) => ({
  value: u,
  label: u.charAt(0).toUpperCase() + u.slice(1),
}))

export default function ProductFormDrawer({
  open,
  onClose,
  isEditing,
  values,
  errors,
  submitError,
  isSaving,
  onFieldChange,
  onStepMinStock,
  onSubmit,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Produk' : 'Tambah Produk'}
      variant="drawer"
      footer={
        <>
          <Button variant="secondary" disabled={isSaving} onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form="product-master-form"
            loading={isSaving}
            loadingText="Menyimpan..."
          >
            Simpan Produk
          </Button>
        </>
      }
    >
      <form id="product-master-form" noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input
          label="Nama Produk"
          required
          placeholder="Contoh: Otak-Otak Ikan 500g"
          value={values.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          error={errors.name}
          disabled={isSaving}
        />

        <Select
          label="Kategori"
          required
          options={CATEGORY_OPTIONS}
          value={values.category}
          onChange={(e) => onFieldChange('category', e.target.value)}
          error={errors.category}
          disabled={isSaving}
        />

        <Select
          label="Satuan"
          required
          options={UNIT_OPTIONS}
          value={values.unit}
          onChange={(e) => onFieldChange('unit', e.target.value)}
          error={errors.unit}
          disabled={isSaving}
        />

        <Input
          label="Harga Jual (Rp)"
          required
          type="number"
          min="1"
          step="500"
          inputMode="numeric"
          placeholder="Contoh: 28000"
          value={values.price}
          onChange={(e) => onFieldChange('price', e.target.value)}
          error={errors.price}
          disabled={isSaving}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="product-min-stock" className="text-sm font-semibold text-ink">
            Stok Minimum
          </label>
          <div className="flex items-stretch">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onStepMinStock(-1)}
              aria-label="Kurangi stok minimum"
              className="flex h-12 w-12 items-center justify-center rounded-l-control border border-r-0 border-line bg-surface text-ink transition hover:bg-surface-subtle active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
            >
              <Minus size={18} aria-hidden="true" />
            </button>
            <input
              id="product-min-stock"
              type="number"
              min="0"
              inputMode="numeric"
              value={values.minStock}
              onChange={(e) => onFieldChange('minStock', e.target.value)}
              disabled={isSaving}
              aria-invalid={errors.minStock ? true : undefined}
              className="h-12 w-full border border-line bg-surface text-center text-base font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            />
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onStepMinStock(1)}
              aria-label="Tambah stok minimum"
              className="flex h-12 w-12 items-center justify-center rounded-r-control border border-l-0 border-line bg-surface text-ink transition hover:bg-surface-subtle active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          {errors.minStock && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors.minStock}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-canvas px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">Aktif</p>
            <p className="text-xs text-ink-muted">
              Produk aktif tampil di Kasir dan daftar stok operasional.
            </p>
          </div>
          <input
            type="checkbox"
            checked={values.active}
            onChange={(e) => onFieldChange('active', e.target.checked)}
            disabled={isSaving}
            className="h-5 w-5 accent-brand"
          />
        </label>

        {submitError && (
          <p role="alert" className="rounded-control bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
            {submitError}
          </p>
        )}
      </form>
    </Modal>
  )
}
