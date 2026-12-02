import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { DEFAULT_HOME_BY_ROLE } from './menuConfig'

export default function GuestRoute({ children }) {
  const { isAuthenticated, user } = useAuth()

  if (isAuthenticated) {
    const target = DEFAULT_HOME_BY_ROLE[user.role] ?? '/kasir'
    return <Navigate to={target} replace />
  }

  return children
}
