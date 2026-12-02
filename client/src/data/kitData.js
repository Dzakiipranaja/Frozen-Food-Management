// Data statis untuk halaman /kit (dipisah dari JSX).
export const semanticColors = [
  { name: 'Success', note: 'Aman / Aktif / Fast', main: '#15803d', soft: '#dcfce7', tone: 'success' },
  { name: 'Info / AI', note: 'Shift / QRIS / saran AI', main: '#0369a1', soft: '#e0f2fe', tone: 'info' },
  { name: 'Warning', note: 'Stok menipis', main: '#b45309', soft: '#fef3c7', tone: 'warning' },
  { name: 'Expiry', note: 'Segera kedaluwarsa', main: '#c2410c', soft: '#ffedd5', tone: 'expiry' },
  { name: 'Danger', note: 'Habis / error', main: '#b91c1c', soft: '#fee2e2', tone: 'danger' },
]

export const brandColors = [
  { name: 'Brand', hex: '#c8161d', className: 'bg-brand' },
  { name: 'Brand hover', hex: '#9b0f15', className: 'bg-brand-hover' },
  { name: 'Brand soft', hex: '#fdecec', className: 'bg-brand-soft' },
  { name: 'Accent', hex: '#ffc72c', className: 'bg-brand-accent' },
  { name: 'Canvas', hex: '#faf7f5', className: 'bg-canvas' },
  { name: 'Surface', hex: '#ffffff', className: 'bg-surface' },
  { name: 'Surface subtle', hex: '#f5f0ed', className: 'bg-surface-subtle' },
  { name: 'Border', hex: '#e8e1dd', className: 'bg-line' },
  { name: 'Ink', hex: '#1f1a1a', className: 'bg-ink' },
  { name: 'Ink muted', hex: '#6b6361', className: 'bg-ink-muted' },
]

export const badgeSamples = [
  { tone: 'success', label: 'Aman' },
  { tone: 'info', label: 'Shift Pagi' },
  { tone: 'warning', label: 'Menipis' },
  { tone: 'expiry', label: 'Segera Kedaluwarsa' },
  { tone: 'danger', label: 'Habis' },
  { tone: 'neutral', label: 'Slow' },
  { tone: 'brand', label: '7' },
]

export const categoryOptions = [
  { value: 'nugget', label: 'Nugget' },
  { value: 'sosis', label: 'Sosis' },
  { value: 'bakso', label: 'Bakso' },
  { value: 'seafood', label: 'Seafood' },
  { value: 'minuman', label: 'Minuman' },
]
