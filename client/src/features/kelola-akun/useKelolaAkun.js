import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { ROLES } from '../../routes/menuConfig'
import {
  createAccount,
  listAccounts,
  resetAccountPassword,
  toggleAccountActive,
  updateAccount,
} from '../../services/authService'

const EMPTY_FORM = {
  name: '',
  username: '',
  password: '',
  role: ROLES.PEGAWAI,
  shift: 'Pagi',
  active: true,
}

export function useKelolaAkun() {
  const { user: currentUser } = useAuth()
  const toast = useToast()

  const [accounts, setAccounts] = useState([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState(null)
  const [formValues, setFormValues] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [resetTarget, setResetTarget] = useState(null)
  const [isResetting, setIsResetting] = useState(false)

  const [toggleTarget, setToggleTarget] = useState(null) // { account, nextActive }
  const [isToggling, setIsToggling] = useState(false)

  // Muat daftar akun dari API saat halaman dibuka (khusus pemilik).
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listAccounts()
        if (!cancelled) setAccounts(data)
      } catch (err) {
        if (!cancelled) toast.error(err instanceof Error ? err.message : 'Gagal memuat akun.')
      } finally {
        if (!cancelled) setLoadingAccounts(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [toast])

  const activeOwnerCount = useMemo(
    () => accounts.filter((acc) => acc.role === ROLES.PEMILIK && acc.active !== false).length,
    [accounts],
  )

  const canDeactivate = useCallback(
    (account) => {
      if (account.id === currentUser?.id) return false
      if (account.role === ROLES.PEMILIK && activeOwnerCount <= 1) return false
      return true
    },
    [activeOwnerCount, currentUser],
  )

  const openCreateDrawer = useCallback(() => {
    setEditingAccount(null)
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setSubmitError('')
    setDrawerOpen(true)
  }, [])

  const openEditDrawer = useCallback((account) => {
    setEditingAccount(account)
    setFormValues({
      name: account.name,
      username: account.username,
      password: '',
      role: account.role,
      shift: account.shift === 'Shift Sore' ? 'Sore' : 'Pagi',
      active: account.active !== false,
    })
    setFormErrors({})
    setSubmitError('')
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => {
    if (isSaving) return
    setDrawerOpen(false)
  }, [isSaving])

  const setField = useCallback((field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }))
    setFormErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    setSubmitError('')
  }, [])

  const handleSave = useCallback(
    async (e) => {
      e?.preventDefault()
      if (isSaving) return

      const errors = {}
      const cleanName = formValues.name.trim()
      const cleanUsername = formValues.username.trim().toLowerCase()

      if (!cleanName) errors.name = 'Nama lengkap wajib diisi'
      if (!cleanUsername) {
        errors.username = 'Username wajib diisi'
      } else if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
        errors.username = 'Gunakan 3–32 karakter (huruf, angka, titik, atau _)'
      }

      if (!editingAccount && formValues.password.length < 6) {
        errors.password = 'Kata sandi sementara minimal 6 karakter'
      }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors)
        return
      }

      setIsSaving(true)
      setSubmitError('')

      try {
        if (editingAccount) {
          const result = await updateAccount(
            editingAccount.id,
            {
              name: cleanName,
              username: cleanUsername,
              role: formValues.role,
              shift: formValues.shift,
              active: formValues.active,
            },
            currentUser?.id,
          )
          setAccounts(result.accounts)
          toast.success(`Akun ${cleanName} berhasil diperbarui.`)
        } else {
          const result = await createAccount({
            name: cleanName,
            username: cleanUsername,
            password: formValues.password,
            role: formValues.role,
            shift: formValues.shift,
            active: formValues.active,
          })
          setAccounts(result.accounts)
          toast.success(`Akun ${cleanName} berhasil dibuat.`)
        }
        setDrawerOpen(false)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal menyimpan akun. Coba lagi.'
        setSubmitError(message)
        toast.error(message)
      } finally {
        setIsSaving(false)
      }
    },
    [currentUser, editingAccount, formValues, isSaving, toast],
  )

  const requestResetPassword = useCallback((account) => {
    setResetTarget(account)
  }, [])

  const closeResetModal = useCallback(() => {
    if (isResetting) return
    setResetTarget(null)
  }, [isResetting])

  const confirmResetPassword = useCallback(async () => {
    if (!resetTarget || isResetting) return
    setIsResetting(true)
    try {
      const result = await resetAccountPassword(resetTarget.id)
      setAccounts(result.accounts)
      toast.success(
        `Kata sandi sementara baru untuk ${resetTarget.name} telah dibuat.`,
      )
      setResetTarget(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mereset kata sandi.'
      toast.error(message)
    } finally {
      setIsResetting(false)
    }
  }, [isResetting, resetTarget, toast])

  const requestToggleActive = useCallback((account) => {
    setToggleTarget({ account, nextActive: account.active === false })
  }, [])

  const closeToggleModal = useCallback(() => {
    if (isToggling) return
    setToggleTarget(null)
  }, [isToggling])

  const confirmToggleActive = useCallback(async () => {
    if (!toggleTarget || isToggling) return
    setIsToggling(true)
    try {
      const result = await toggleAccountActive(
        toggleTarget.account.id,
        toggleTarget.nextActive,
        currentUser?.id,
      )
      setAccounts(result.accounts)
      toast.success(
        toggleTarget.nextActive
          ? `Akun ${toggleTarget.account.name} diaktifkan kembali.`
          : `Akun ${toggleTarget.account.name} dinonaktifkan.`,
      )
      setToggleTarget(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengubah status akun.'
      toast.error(message)
    } finally {
      setIsToggling(false)
    }
  }, [currentUser, isToggling, toast, toggleTarget])

  return {
    currentUser,
    accounts,
    loadingAccounts,
    canDeactivate,
    drawerOpen,
    editingAccount,
    formValues,
    formErrors,
    submitError,
    isSaving,
    openCreateDrawer,
    openEditDrawer,
    closeDrawer,
    setField,
    handleSave,
    resetTarget,
    isResetting,
    requestResetPassword,
    closeResetModal,
    confirmResetPassword,
    toggleTarget,
    isToggling,
    requestToggleActive,
    closeToggleModal,
    confirmToggleActive,
  }
}
