import { Navigate, Route, Routes } from 'react-router-dom'
import UiKitPage from '../features/ui-kit/UiKitPage'

// Rute fitur ditambahkan bertahap. Sementara hanya /kit.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/kit" element={<UiKitPage />} />
      <Route path="*" element={<Navigate to="/kit" replace />} />
    </Routes>
  )
}
