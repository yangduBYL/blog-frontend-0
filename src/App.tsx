import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AdminGuard } from '@/components/layout/AdminGuard'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { useThemeStore } from '@/stores/themeStore'

const HomePage = lazy(() => import('@/pages/blog/HomePage'))
const ArticleDetailPage = lazy(() => import('@/pages/blog/ArticleDetailPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminArticlesPage = lazy(() => import('@/pages/admin/AdminArticlesPage'))
const AdminArticleEditPage = lazy(() => import('@/pages/admin/AdminArticleEditPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

function ThemeInitializer({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
  return children
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeInitializer>
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              {/* 游客端 */}
              <Route path="/" element={<HomePage />} />
              <Route path="/article/:slug" element={<ArticleDetailPage />} />

              {/* 身份选择 / 开发者登录 */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin/login" element={<Navigate to="/login?mode=developer" replace />} />

              {/* 管理端（需 JWT） */}
              <Route
                path="/admin"
                element={
                  <AdminGuard>
                    <AdminLayout />
                  </AdminGuard>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="articles" element={<AdminArticlesPage />} />
                <Route path="articles/new" element={<AdminArticleEditPage />} />
                <Route path="articles/:id/edit" element={<AdminArticleEditPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ThemeInitializer>
    </QueryClientProvider>
  )
}
