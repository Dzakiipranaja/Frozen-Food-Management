import { useState } from 'react'
import { AlertCircle, RefreshCw, ShoppingCart } from 'lucide-react'
import { Button, Card, Modal, Spinner } from '../../components/ui'
import { useStore } from '../../hooks/useStore'
import { cn } from '../../utils/cn'
import { formatRupiah } from '../../utils/format'
import CartPanel from './CartPanel'
import ProductCatalog from './ProductCatalog'
import TodayHistoryTab from './TodayHistoryTab'
import { useKasir } from './useKasir'

const TABS = [
  { id: 'transaksi', label: 'Transaksi Baru' },
  { id: 'riwayat', label: 'Riwayat Hari Ini' },
]

export default function KasirPage() {
  const { loading: storeLoading, error: storeError, refreshAll } = useStore()
  const kasir = useKasir()
  const [mobileCartOpen, setMobileCartOpen] = useState(false)

  const handleSubmitAndCloseMobile = async () => {
    const ok = await kasir.submitTransaction()
    if (ok) {
      setMobileCartOpen(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 border-b border-line sm:flex-row sm:items-end sm:justify-between">
        <div
          role="tablist"
          aria-label="Bagian halaman Kasir"
          className="flex gap-6"
        >
          {TABS.map((tab) => {
            const isActive = kasir.activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => kasir.setActiveTab(tab.id)}
                className={cn(
                  'relative -mb-px pb-3 text-sm font-semibold transition duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
                  isActive
                    ? 'border-b-2 border-brand text-brand'
                    : 'text-ink-muted hover:text-ink',
                )}
              >
                {tab.label}
                {tab.id === 'riwayat' && kasir.todayTransactions.length > 0 && (
                  <span className="ml-2 rounded-full bg-surface-subtle px-2 py-0.5 text-xs font-semibold text-ink-secondary">
                    {kasir.todayTransactions.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => kasir.setActiveTab('riwayat')}
          className="mb-2 inline-flex items-center gap-2 self-start rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-secondary shadow-sm transition hover:border-brand/30 hover:text-ink sm:self-auto"
        >
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
          <span>Hari ini: {kasir.todayTransactions.length} transaksi</span>
          <span className="text-line">•</span>
          <span className="font-bold text-brand">{formatRupiah(kasir.todayRevenue)}</span>
        </button>
      </div>

      {storeError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
            <span>{storeError}</span>
          </div>
          <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={refreshAll}>
            Coba Lagi
          </Button>
        </div>
      )}

      {storeLoading && kasir.filteredProducts.length === 0 ? (
        <Card padding="p-8" className="flex flex-col items-center justify-center gap-3 text-center">
          <Spinner size={28} className="text-brand" label="Memuat katalog produk" />
          <p className="text-sm font-medium text-ink-muted">Memuat data produk dari server...</p>
        </Card>
      ) : kasir.activeTab === 'transaksi' ? (
        <div
          id="panel-transaksi"
          role="tabpanel"
          aria-labelledby="tab-transaksi"
          className="grid grid-cols-1 items-start gap-5 pb-20 md:grid-cols-[minmax(0,1fr)_300px] md:pb-0 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]"
        >
          <ProductCatalog
            products={kasir.filteredProducts}
            searchQuery={kasir.searchQuery}
            onSearchChange={kasir.setSearchQuery}
            selectedCategory={kasir.selectedCategory}
            onCategoryChange={kasir.setSelectedCategory}
            cartQtyByProduct={kasir.cartQtyByProduct}
            onAddToCart={kasir.addToCart}
          />

          <div className="hidden md:sticky md:top-24 md:block">
            <CartPanel
              items={kasir.cartItems}
              totalAmount={kasir.totalAmount}
              paymentMethod={kasir.paymentMethod}
              onPaymentMethodChange={kasir.setPaymentMethod}
              canSubmit={kasir.canSubmit}
              isSubmitting={kasir.isSubmitting}
              submitError={kasir.submitError}
              onIncrement={kasir.incrementItem}
              onDecrement={kasir.decrementItem}
              onQtyChange={kasir.setItemQty}
              onRemove={kasir.removeItem}
              onClear={kasir.clearCart}
              onSubmit={kasir.submitTransaction}
            />
          </div>
        </div>
      ) : (
        <div
          id="panel-riwayat"
          role="tabpanel"
          aria-labelledby="tab-riwayat"
        >
          <TodayHistoryTab
            transactions={kasir.todayTransactions}
            totalRevenue={kasir.todayRevenue}
            user={kasir.user}
          />
        </div>
      )}

      {/* Bilah keranjang mobile (di atas bottom nav, khusus ponsel < md; iPad menampilkan panel kanan langsung) */}
      {kasir.activeTab === 'transaksi' && (
        <div className="fixed inset-x-0 bottom-16 z-20 border-t border-line bg-surface px-4 py-3 shadow-md md:hidden">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-muted">
                {kasir.totalItemCount > 0
                  ? `${kasir.totalItemCount} item di keranjang`
                  : 'Keranjang kosong'}
              </p>
              <p className="truncate text-base font-bold text-ink">
                {formatRupiah(kasir.totalAmount)}
              </p>
            </div>
            <Button
              size="sm"
              leftIcon={ShoppingCart}
              onClick={() => setMobileCartOpen(true)}
            >
              Keranjang{kasir.totalItemCount > 0 ? ` (${kasir.totalItemCount})` : ''}
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={mobileCartOpen}
        onClose={() => setMobileCartOpen(false)}
        title="Keranjang"
        variant="drawer"
      >
        <CartPanel
          inDrawer
          items={kasir.cartItems}
          totalAmount={kasir.totalAmount}
          paymentMethod={kasir.paymentMethod}
          onPaymentMethodChange={kasir.setPaymentMethod}
          canSubmit={kasir.canSubmit}
          isSubmitting={kasir.isSubmitting}
          submitError={kasir.submitError}
          onIncrement={kasir.incrementItem}
          onDecrement={kasir.decrementItem}
          onQtyChange={kasir.setItemQty}
          onRemove={kasir.removeItem}
          onClear={kasir.clearCart}
          onSubmit={handleSubmitAndCloseMobile}
        />
      </Modal>
    </div>
  )
}
