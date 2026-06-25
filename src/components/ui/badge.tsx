import { cn } from '@/lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variant === 'default' && 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]',
        variant === 'secondary' && 'bg-[var(--color-accent)] text-[var(--color-foreground)]',
        className,
      )}
      {...props}
    />
  )
}
