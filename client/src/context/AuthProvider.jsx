import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { clearStoredSession, getStoredSession, login as loginRequest } from '../services/authService'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession())

  const login = useCallback(async (credentials) => {
    const nextSession = await loginRequest(credentials)
    setSession(nextSession)
    return nextSession
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.user),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
