import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import MerchantPage from './pages/MerchantPage'
import AdminPage from './pages/AdminPage'
import MerchantStorePage from './pages/MerchantStorePage'
import { useAuth } from './auth/useAuth'

function RequireAuth({ children, role }: { children: JSX.Element; role: 'merchant' | 'admin' }) {
  const { token, isAdmin } = useAuth()
  if (!token) return <Navigate to="/" replace />
  if (role === 'admin' && !isAdmin) return <Navigate to="/merchant" replace />
  if (role === 'merchant' && isAdmin) return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/merchant"
          element={
            <RequireAuth role="merchant">
              <MerchantPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAuth role="admin">
              <AdminPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/merchants/:id"
          element={
            <RequireAuth role="admin">
              <MerchantStorePage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
