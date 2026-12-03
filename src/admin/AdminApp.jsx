import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '../auth/AuthProvider'
import { AdminSetupNotice, AdminSplash, AdminUnauthorised } from './AdminNotice'
import AdminLogin from './AdminLogin'
import AdminLayout from './AdminLayout'
import { ToastProvider } from './components/ToastProvider'
import { AdminDataProvider } from './AdminDataProvider'
import Overview from './pages/Overview'
import ProductsPage from './pages/ProductsPage'
import CategoriesPage from './pages/CategoriesPage'
import '../styles/admin.css'

function AdminGate() {
  const { configured, loading, ready, session, isAdmin } = useAuth()

  if (!configured) return <AdminSetupNotice />
  if (loading || !ready) return <AdminSplash />
  if (!session) return <AdminLogin />
  if (!isAdmin) return <AdminUnauthorised />

  return (
    <ToastProvider>
      <AdminDataProvider>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route index element={<Overview />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </AdminDataProvider>
    </ToastProvider>
  )
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <AdminGate />
    </AuthProvider>
  )
}
