import { Link } from 'react-router-dom'
import { Eye, Heart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import type { ArticleListItem } from '@/types'

interface ArticleCardProps {
  article: ArticleListItem
  index?: number
}

export function ArticleCard({ article, index = 0 }: ArticleCardProps) {
  return (
    <Card
      className="article-card group overflow-hidden transition hover:shadow-lg"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <Link to={`/article/${article.slug}`}>
        {article.cover && (
          <div className="aspect-[16/9] overflow-hidden">
            <img
              src={article.cover}
              alt={article.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <CardContent className="p-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {article.tags?.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
          <h2 className="mb-2 text-xl font-bold transition group-hover:text-[var(--color-primary)]">
            {article.title}
          </h2>
          <p className="mb-4 line-clamp-2 text-[var(--color-muted-foreground)]">{article.excerpt}</p>
          <div className="flex items-center justify-between text-sm text-[var(--color-muted-foreground)]">
            <span>{formatDate(article.createTime)}</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {article.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {article.likeCount}
              </span>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
