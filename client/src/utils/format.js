const rupiah = new Intl.NumberFormat('id-ID')

// 38000 -> "Rp 38.000"
export function formatRupiah(value) {
  return `Rp ${rupiah.format(Number(value) || 0)}`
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

// "2027-04-30" atau Date -> "30 Apr 2027"
export function formatTanggalPendek(value) {
  if (!value) return '-'
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

// Date / ISO string -> "10.42"
export function formatJam(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '--.--'
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}.${minutes}`
}

// Tanggal lokal hari ini dalam format YYYY-MM-DD (untuk input type="date")
export function getTodayISODate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isSameLocalDay(isoValue, referenceDate = new Date()) {
  if (!isoValue) return false
  const target = new Date(isoValue)
  if (Number.isNaN(target.getTime())) return false
  return (
    target.getFullYear() === referenceDate.getFullYear() &&
    target.getMonth() === referenceDate.getMonth() &&
    target.getDate() === referenceDate.getDate()
  )
}
