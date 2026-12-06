import { useState } from 'react'

// Logika form demo untuk /kit: validasi sederhana + simulasi proses.
export function useKitForm() {
  const [values, setValues] = useState({ nama: '', jumlah: '', kategori: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const setField = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!values.nama.trim()) next.nama = 'Nama produk wajib diisi'
    if (!(Number(values.jumlah) > 0)) next.jumlah = 'Jumlah harus lebih dari 0'
    if (!values.kategori) next.kategori = 'Pilih kategori produk'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  // onDone dipanggil setelah simulasi proses selesai
  const submit = (onDone) => (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setValues({ nama: '', jumlah: '', kategori: '' })
      onDone?.()
    }, 1200)
  }

  return { values, errors, submitting, setField, submit }
}
