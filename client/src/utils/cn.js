// Gabungkan class secara kondisional (tanpa dependency tambahan)
export function cn(...parts) {
  return parts.filter(Boolean).join(' ')
}
