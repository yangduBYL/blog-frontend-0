import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { animate, createTimeline } from 'animejs'
import { ArticleCard } from '@/components/blog/ArticleCard'
import { Button } from '@/components/ui/button'
import { GuestHeader } from '@/components/layout/GuestHeader'
import { Footer } from '@/components/layout/Footer'
import { articleApi, tagApi } from '@/lib/api'

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(1)
  const [selectedTag, setSelectedTag] = useState<string>()

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: () => tagApi.list(),
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['articles', page, selectedTag],
    queryFn: () => articleApi.list(page, 9, selectedTag),
  })

  useEffect(() => {
    if (!heroRef.current) return
    createTimeline()
      .add(heroRef.current, {
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 800,
        ease: 'outExpo',
      })
      .add('.hero-subtitle', {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        ease: 'outExpo',
      }, '-=400')
  }, [])

  useEffect(() => {
    if (!gridRef.current || isLoading) return
    animate('.article-card', {
      opacity: [0, 1],
      translateY: [24, 0],
      delay: (_el: Element, i: number) => i * 80,
      duration: 600,
      ease: 'outExpo',
    })
  }, [data, isLoading])

  const articles = data?.data.records ?? []
  const total = data?.data.total ?? 0
  const totalPages = Math.ceil(total / 9)

  return (
    <div className="flex min-h-screen flex-col">
      <GuestHeader
        tags={tagsData?.data ?? []}
        selectedTag={selectedTag}
        onTagSelect={(tag) => {
          setSelectedTag(tag)
          setPage(1)
        }}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <section ref={heroRef} className="mb-12 opacity-0">
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
            记录思考与代码
          </h1>
          <p className="hero-subtitle max-w-2xl text-lg text-[var(--color-muted-foreground)] opacity-0">
            分享技术笔记、项目实践与生活感悟。当前以游客身份浏览，可
            <Link to="/login" className="mx-1 text-[var(--color-primary)] hover:underline">
              登录切换身份
            </Link>
            。
          </p>
        </section>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl bg-[var(--color-accent)]" />
            ))}
          </div>
        ) : (
          <>
            <div ref={gridRef} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article, index) => (
                <ArticleCard key={article.id} article={article} index={index} />
              ))}
            </div>
            {articles.length === 0 && (
              <p className="py-20 text-center text-[var(--color-muted-foreground)]">暂无文章</p>
            )}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((p) => p - 1)}
                >
                  上一页
                </Button>
                <span className="flex items-center px-4 text-sm text-[var(--color-muted-foreground)]">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  下一页
                </Button>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
