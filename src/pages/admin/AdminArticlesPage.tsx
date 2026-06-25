import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { adminApi } from '@/lib/api'
import { adminArticleKeys } from '@/lib/queryKeys'
import { formatDate } from '@/lib/utils'

export default function AdminArticlesPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: adminArticleKeys.list(1, 50),
    queryFn: () => adminApi.listArticles(1, 50),
    refetchOnMount: 'always',
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteArticle(id),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: adminArticleKeys.all })
      await queryClient.refetchQueries({ queryKey: adminArticleKeys.stats })
      await queryClient.invalidateQueries({ queryKey: ['articles'] })
    },
  })

  const articles = data?.data.records ?? []

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">文章管理</h1>
        <Link to="/admin/articles/new">
          <Button>
            <Plus className="h-4 w-4" />
            新建文章
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-[var(--color-accent)]" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <Card key={article.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <h3 className="font-medium">{article.title}</h3>
                  <p className="text-sm text-[var(--color-muted-foreground)]">
                    {formatDate(article.createTime)} · {article.slug}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/admin/articles/${article.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Pencil className="h-4 w-4" />
                      编辑
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm('确定删除这篇文章？')) {
                        deleteMutation.mutate(article.id)
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {articles.length === 0 && (
            <p className="py-12 text-center text-[var(--color-muted-foreground)]">暂无文章</p>
          )}
        </div>
      )}
    </div>
  )
}
