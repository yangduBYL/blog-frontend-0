import { Link, useLocation } from 'react-router-dom'
import { LogIn, Moon, Sun, User, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

interface GuestHeaderProps {
  onTagSelect?: (tag: string | undefined) => void
  selectedTag?: string
  tags?: { id: number; name: string }[]
}

/** 游客端顶栏：展示当前身份，提供登录/切换入口 */
export function GuestHeader({ onTagSelect, selectedTag, tags = [] }: GuestHeaderProps) {
  const { theme, toggleTheme } = useThemeStore()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const nickname = useAuthStore((s) => s.nickname)
  const location = useLocation()

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Blog<span className="text-[var(--color-primary)]">.</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Badge
            variant="secondary"
            className={cn(
              'hidden gap-1 sm:inline-flex',
              isAuthenticated ? 'border-[var(--color-primary)]/30' : '',
            )}
          >
            {isAuthenticated ? (
              <>
                <Wrench className="h-3 w-3" />
                开发者：{nickname || '已登录'}
              </>
            ) : (
              <>
                <User className="h-3 w-3" />
                游客模式
              </>
            )}
          </Badge>

          {isAuthenticated ? (
            <Link to="/admin">
              <Button variant="outline" size="sm">
                <Wrench className="h-4 w-4" />
                管理后台
              </Button>
            </Link>
          ) : (
            <Link to={`/login?from=${encodeURIComponent(location.pathname)}`}>
              <Button variant="outline" size="sm">
                <LogIn className="h-4 w-4" />
                登录
              </Button>
            </Link>
          )}

          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="切换主题">
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pb-4">
          <button
            onClick={() => onTagSelect?.(undefined)}
            className={`rounded-full px-3 py-1 text-sm transition ${
              !selectedTag
                ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                : 'bg-[var(--color-accent)] hover:opacity-80'
            }`}
          >
            全部
          </button>
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => onTagSelect?.(tag.name)}
              className={`rounded-full px-3 py-1 text-sm transition ${
                selectedTag === tag.name
                  ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                  : 'bg-[var(--color-accent)] hover:opacity-80'
              }`}
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}
    </header>
  )
}
