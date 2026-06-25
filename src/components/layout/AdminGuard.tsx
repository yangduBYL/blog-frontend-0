import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

/** 管理端路由守卫：未登录时跳转登录页 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()

  if (!isAuthenticated) {
    const redirect = `/login?mode=developer&from=${encodeURIComponent(location.pathname)}`
    return <Navigate to={redirect} replace />
  }

  return children
}
