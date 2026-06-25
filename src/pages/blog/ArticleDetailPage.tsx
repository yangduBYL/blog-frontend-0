import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { animate } from 'animejs'
import { ArrowLeft, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CommentSection } from '@/components/blog/CommentSection'
import { LikeButton } from '@/components/blog/LikeButton'
import { GuestHeader } from '@/components/layout/GuestHeader'
import { Footer } from '@/components/layout/Footer'
import { articleApi, commentApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const contentRef = useRef<HTMLDivElement>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => articleApi.detail(slug!),
    enabled: !!slug,
  })

  const { data: commentsData } = useQuery({
    queryKey: ['comments', data?.data.id],
    queryFn: () => commentApi.list(data!.data.id),
    enabled: !!data?.data.id,
  })

  useEffect(() => {
    if (!contentRef.current || isLoading) return
    animate(contentRef.current, {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 700,
      ease: 'outExpo',
    })
  }, [isLoading, slug])

  const article = data?.data

  return (
    <div className="flex min-h-screen flex-col">
      <GuestHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        {isLoading && (
          <div className="space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded bg-[var(--color-accent)]" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--color-accent)]" />
            <div className="h-64 animate-pulse rounded bg-[var(--color-accent)]" />
          </div>
        )}

        {error && (
          <p className="py-20 text-center text-red-500">文章不存在或加载失败</p>
        )}

        {article && (
          <article ref={contentRef} className="opacity-0">
            {article.cover && (
              <img
                src={article.cover}
                alt={article.title}
                className="mb-8 w-full rounded-xl object-cover"
              />
            )}
            <div className="mb-4 flex flex-wrap gap-2">
              {article.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="mb-4 text-3xl font-bold md:text-4xl">{article.title}</h1>
            <div className="mb-8 flex items-center gap-4 text-sm text-[var(--color-muted-foreground)]">
              <span>{formatDate(article.createTime)}</span>
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {article.viewCount}
              </span>
              <LikeButton
                articleId={article.id}
                slug={article.slug}
                initialLikeCount={article.likeCount}
              />
            </div>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
            <CommentSection
              articleId={article.id}
              comments={commentsData?.data ?? []}
            />
          </article>
        )}
      </main>
      <Footer />
    </div>
  )
}
