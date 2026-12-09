import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { DEFAULT_HOME_BY_ROLE } from '../../routes/menuConfig'

export function useLoginForm() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleUsernameChange = (e) => {
    setUsername(e.target.value)
    setFieldErrors((prev) => ({ ...prev, username: '' }))
    if (authError) setAuthError('')
  }

  const handlePasswordChange = (e) => {
    setPassword(e.target.value)
    setFieldErrors((prev) => ({ ...prev, password: '' }))
    if (authError) setAuthError('')
  }

  const fillDemoCredentials = (demoUsername, demoPassword) => {
    setUsername(demoUsername)
    setPassword(demoPassword)
    setFieldErrors({})
    setAuthError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const nextErrors = {}
    if (!username.trim()) nextErrors.username = 'Username wajib diisi.'
    if (!password) nextErrors.password = 'Kata sandi wajib diisi.'

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      setAuthError('')
      return
    }

    setFieldErrors({})
    setAuthError('')
    setLoading(true)

    try {
      const session = await login({ username, password })
      const target = DEFAULT_HOME_BY_ROLE[session.user.role] ?? '/kasir'
      toast.success(`Selamat datang, ${session.user.name}.`)
      navigate(target, { replace: true })
    } catch (err) {
      setAuthError(err?.message || 'Username atau kata sandi salah. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return {
    username,
    password,
    fieldErrors,
    authError,
    loading,
    handleUsernameChange,
    handlePasswordChange,
    fillDemoCredentials,
    handleSubmit,
  }
}
