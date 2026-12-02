const rupiah = new Intl.NumberFormat('id-ID')

// 38000 -> "Rp 38.000"
export function formatRupiah(value) {
  return `Rp ${rupiah.format(value)}`
}

// Date -> "Kamis, 26 November 2026"
export function formatTanggalPanjang(date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
