import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RichTextEditor } from '@/components/editor/RichTextEditor'
import { adminApi } from '@/lib/api'
import { adminArticleKeys } from '@/lib/queryKeys'

const schema = z.object({
  title: z.string().min(1, '标题不能为空'),
  slug: z.string().optional(),
  content: z.string().min(1, '内容不能为空'),
  excerpt: z.string().optional(),
  cover: z.string().optional(),
  status: z.number(),
  tags: z.string(),
})

type FormData = z.infer<typeof schema>

function parseArticleId(id: string | undefined): number | null {
  if (!id || id === 'new') return null
  const parsed = Number(id)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export default function AdminArticleEditPage() {
  const { id } = useParams<{ id: string }>()
  const articleId = parseArticleId(id)
  const isNew = articleId === null && (id === undefined || id === 'new')
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (id && id !== 'new' && articleId === null) {
      navigate('/admin/articles', { replace: true })
    }
  }, [id, articleId, navigate])

  const { data, isLoading } = useQuery({
    queryKey: ['admin-article', articleId],
    queryFn: () => adminApi.getArticle(articleId!),
    enabled: articleId !== null,
  })

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      content: '',
      status: 0,
      tags: '',
    },
  })

  const coverUrl = watch('cover')

  useEffect(() => {
    if (data?.data) {
      const article = data.data
      reset({
        title: article.title,
        slug: article.slug,
        content: article.content,
        excerpt: article.excerpt,
        cover: article.cover,
        status: article.status,
        tags: article.tags?.join(', ') ?? '',
      })
    }
  }, [data, reset])

  const saveMutation = useMutation({
    mutationFn: (form: FormData) => {
      const payload = {
        title: form.title,
        slug: form.slug,
        content: form.content,
        excerpt: form.excerpt,
        cover: form.cover,
        status: form.status,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      }
      if (isNew) {
        return adminApi.createArticle(payload)
      }
      if (articleId === null) {
        return Promise.reject(new Error('无效的文章 ID'))
      }
      return adminApi.updateArticle(articleId, payload)
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: adminArticleKeys.all })
      await queryClient.refetchQueries({ queryKey: adminArticleKeys.stats })
      await queryClient.invalidateQueries({ queryKey: ['articles'] })
      navigate('/admin/articles')
    },
  })

  const uploadCover = async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const res = await adminApi.upload(file)
        setValue('cover', res.data.url)
      } catch (err) {
        const message = err instanceof Error ? err.message : '封面上传失败'
        alert(message)
      }
    }
    input.click()
  }

  if (articleId !== null && isLoading) {
    return <div className="h-64 animate-pulse rounded-xl bg-[var(--color-accent)]" />
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold">{isNew ? '新建文章' : '编辑文章'}</h1>
      <form
        onSubmit={handleSubmit((form) => saveMutation.mutate(form))}
        className="space-y-6"
      >
        <div>
          <Label htmlFor="title">标题</Label>
          <Input id="title" {...register('title')} />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>
        <div>
          <Label htmlFor="slug">Slug（留空自动生成）</Label>
          <Input id="slug" {...register('slug')} />
        </div>
        <div>
          <Label htmlFor="excerpt">摘要</Label>
          <Textarea id="excerpt" rows={2} {...register('excerpt')} />
        </div>
        <div>
          <Label>封面</Label>
          <div className="mt-2 flex items-center gap-4">
            <Input {...register('cover')} placeholder="封面 URL" />
            <Button type="button" variant="outline" onClick={uploadCover}>
              上传
            </Button>
          </div>
          {coverUrl && (
            <div className="mt-3 overflow-hidden rounded-lg border border-[var(--color-border)]">
              <img
                src={coverUrl}
                alt="封面预览"
                className="max-h-48 w-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                }}
              />
            </div>
          )}
        </div>
        <div>
          <Label htmlFor="tags">标签（逗号分隔）</Label>
          <Input id="tags" placeholder="Java, React" {...register('tags')} />
        </div>
        <div>
          <Label>正文</Label>
          {(isNew || data?.data) && (
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  key={articleId ?? 'new'}
                  content={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          )}
          {articleId !== null && isLoading && (
            <div className="flex h-80 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-accent)]">
              <span className="text-sm text-[var(--color-muted-foreground)]">加载文章内容...</span>
            </div>
          )}
          {errors.content && (
            <p className="mt-1 text-sm text-red-500">{errors.content.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="status">状态</Label>
          <select
            id="status"
            className="mt-1 flex h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 text-sm"
            {...register('status', { valueAsNumber: true })}
          >
            <option value={0}>草稿</option>
            <option value={1}>发布</option>
          </select>
        </div>
        {saveMutation.error && (
          <p className="text-sm text-red-500">{saveMutation.error.message}</p>
        )}
        <div className="flex gap-4">
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? '保存中...' : '保存'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/admin/articles')}>
            取消
          </Button>
        </div>
      </form>
    </div>
  )
}
