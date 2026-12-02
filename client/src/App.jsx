import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { StoreProvider } from './context/StoreProvider'
import { ToastProvider } from './context/ToastProvider'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
