import { useState } from 'react'
import { AlertCircle, TrendingDown, TrendingUp } from 'lucide-react'
import { Badge, Button, Input, Modal, Select } from '../../components/ui'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'
import { ADJUSTMENT_REASONS } from '../../utils/inventory'

const REASON_OPTIONS = ADJUSTMENT_REASONS.map((reason) => ({
  value: reason,
  label: reason,
}))

function AdjustStockForm({ product, onClose, onSave }) {
  const [actualStockInput, setActualStockInput] = useState(String(product.stock))
  const [reason, setReason] = useState(ADJUSTMENT_REASONS[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const parsedStock = actualStockInput === '' ? NaN : Number(actualStockInput)
  const isValidNumber = Number.isInteger(parsedStock) && parsedStock >= 0
  const delta = isValidNumber ? parsedStock - product.stock : 0
  const canSubmit = isValidNumber && delta !== 0 && !submitting

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isValidNumber) {
      setError('Stok di freezer harus bilangan bulat 0 atau lebih.')
      return
    }
    if (delta === 0) {
      setError('Masukkan jumlah yang berbeda dari stok di sistem.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSave({
        productId: product.id,
        actualStock: parsedStock,
        reason,
        note,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan penyesuaian stok.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form id="adjust-stock-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Stok di sistem"
          type="text"
          value={String(product.stock)}
          disabled
          readOnly
        />
        <Input
          label="Stok di freezer"
          type="number"
          min={0}
          inputMode="numeric"
          value={actualStockInput}
          onChange={(e) => {
            setActualStockInput(e.target.value)
            setError('')
          }}
          disabled={submitting}
          required
        />
      </div>

      <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-canvas px-4 py-3">
        <span className="text-sm text-ink-secondary">Perubahan stok tercatat</span>
        {isValidNumber ? (
          <Badge
            tone={delta < 0 ? 'warning' : delta > 0 ? 'success' : 'neutral'}
            icon={delta < 0 ? TrendingDown : delta > 0 ? TrendingUp : undefined}
          >
            Selisih: {delta > 0 ? `+${delta}` : delta}
          </Badge>
        ) : (
          <Badge tone="danger">Angka tidak valid</Badge>
        )}
      </div>

      <Select
        label="Alasan"
        options={REASON_OPTIONS}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        disabled={submitting}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="adjust-stock-note" className="text-sm font-semibold text-ink">
          Catatan (opsional)
        </label>
        <textarea
          id="adjust-stock-note"
          rows={3}
          disabled={submitting}
          placeholder="Contoh: 2 bungkus batch lama dikeluarkan dari freezer."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={cn(fieldControl, 'border-line py-3')}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger"
        >
          <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:justify-end">
        <Button variant="secondary" disabled={submitting} onClick={onClose}>
          Batal
        </Button>
        <Button
          type="submit"
          disabled={!canSubmit}
          loading={submitting}
          loadingText="Menyimpan..."
        >
          Simpan Penyesuaian
        </Button>
      </div>
    </form>
  )
}

export default function AdjustStockModal({ product, onClose, onSave }) {
  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product ? `Sesuaikan Stok – ${product.name}` : 'Sesuaikan Stok'}
    >
      {product && (
        <AdjustStockForm
          key={product.id}
          product={product}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  )
}
