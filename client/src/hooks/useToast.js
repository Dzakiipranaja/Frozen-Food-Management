import { useContext } from 'react'
import { ToastContext } from '../context/ToastContext'

// Pakai: const toast = useToast(); toast.success('...'); toast.error('...')
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>')
  return ctx
}
