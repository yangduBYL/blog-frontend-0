import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FileText, LayoutDashboard, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'

const navItems = [
  { to: '/admin', label: '概览', icon: LayoutDashboard, end: true },
  { to: '/admin/articles', label: '文章管理', icon: FileText },
]

export function AdminLayout() {
  const navigate = useNavigate()
  const { nickname, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)]">
        <div className="border-b border-[var(--color-border)] p-6">
          <h1 className="text-lg font-bold">Blog Admin</h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">{nickname || '管理员'}</p>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'hover:bg-[var(--color-accent)]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-2 border-t border-[var(--color-border)] p-4">
          <Link to="/">
            <Button variant="outline" className="w-full">
              切换为游客浏览
            </Button>
          </Link>
          <Button variant="ghost" className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            退出登录
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-[var(--color-background)] p-8">
        <Outlet />
      </main>
    </div>
  )
}
