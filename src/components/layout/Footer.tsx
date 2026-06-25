export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] py-8">
      <div className="mx-auto max-w-6xl px-4 text-center text-sm text-[var(--color-muted-foreground)]">
        <p>© {new Date().getFullYear()} Personal Blog. Built with React & Spring Boot.</p>
      </div>
    </footer>
  )
}
