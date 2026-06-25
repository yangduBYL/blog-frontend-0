import { Link } from 'react-router-dom'
import { Moon, Sun, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useThemeStore } from '@/stores/themeStore'

interface HeaderProps {
  onTagSelect?: (tag: string | undefined) => void
  selectedTag?: string
  tags?: { id: number; name: string }[]
}

export function Header({ onTagSelect, selectedTag, tags = [] }: HeaderProps) {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Blog<span className="text-[var(--color-primary)]">.</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="切换主题">
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          <Link to="/admin">
            <Button variant="outline" size="sm">
              <PenLine className="h-4 w-4" />
              管理
            </Button>
          </Link>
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
