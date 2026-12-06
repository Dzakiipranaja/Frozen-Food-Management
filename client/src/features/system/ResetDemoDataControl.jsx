import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button, Modal } from '../../components/ui'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'

// Tombol reset data demo yang aman (dengan konfirmasi) agar skenario demo bisa diulang.
export default function ResetDemoDataControl() {
  const { resetDemoData } = useStore()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [resetting, setResetting] = useState(false)

  const handleConfirmReset = async () => {
    setResetting(true)
    try {
      await resetDemoData()
      setConfirmOpen(false)
      toast.info('Data demo dikembalikan ke kondisi awal.')
    } catch {
      toast.error('Gagal mereset data demo. Coba lagi.')
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        leftIcon={RotateCcw}
        onClick={() => setConfirmOpen(true)}
      >
        Reset Data Demo
      </Button>

      <Modal
        open={confirmOpen}
        onClose={() => !resetting && setConfirmOpen(false)}
        title="Reset data demo?"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={resetting}
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              loading={resetting}
              loadingText="Mereset..."
              onClick={handleConfirmReset}
            >
              Ya, Reset Data
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-secondary">
          Stok produk, riwayat penjualan Kasir, dan catatan Barang Masuk akan dikembalikan ke data
          demo awal.
        </p>
      </Modal>
    </>
  )
}
