import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { commentApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { Comment } from '@/types'

const schema = z.object({
  nickname: z.string().min(1, '请输入昵称').max(50),
  email: z.string().email('邮箱格式不正确').optional().or(z.literal('')),
  content: z.string().min(1, '请输入评论').max(1000),
})

type FormData = z.infer<typeof schema>

interface CommentSectionProps {
  articleId: number
  comments: Comment[]
}

function countComments(comments: Comment[]): number {
  return comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0)
}

/** 游客端评论区：无需登录即可发表评论 */
export function CommentSection({ articleId, comments: initialComments }: CommentSectionProps) {
  const queryClient = useQueryClient()
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      commentApi.create({
        articleId,
        parentId: replyTo ?? undefined,
        nickname: data.nickname,
        email: data.email || undefined,
        content: data.content,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', articleId] })
      reset()
      setReplyTo(null)
      setSuccessMsg('评论发表成功')
      setTimeout(() => setSuccessMsg(''), 3000)
    },
  })

  const renderComment = (comment: Comment, depth = 0) => (
    <div key={comment.id} className={depth > 0 ? 'ml-8 mt-4 border-l-2 border-[var(--color-border)] pl-4' : ''}>
      <div className="rounded-lg bg-[var(--color-accent)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-medium">{comment.nickname}</span>
          <span className="text-xs text-[var(--color-muted-foreground)]">
            {formatDate(comment.createTime)}
          </span>
        </div>
        <p className="text-sm">{comment.content}</p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => setReplyTo(comment.id)}
        >
          回复
        </Button>
      </div>
      {comment.replies?.map((reply) => renderComment(reply, depth + 1))}
    </div>
  )

  const totalCount = countComments(initialComments)

  return (
    <section className="mt-12 border-t border-[var(--color-border)] pt-12">
      <h3 className="mb-2 flex items-center gap-2 text-2xl font-bold">
        <MessageSquare className="h-6 w-6" />
        评论区
      </h3>
      <p className="mb-6 text-sm text-[var(--color-muted-foreground)]">
        无需登录，填写昵称即可参与讨论（共 {totalCount} 条）
      </p>

      <div className="mb-8 space-y-4">
        {initialComments.map((comment) => renderComment(comment))}
        {initialComments.length === 0 && (
          <p className="text-[var(--color-muted-foreground)]">暂无评论，来抢沙发吧</p>
        )}
      </div>

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6"
      >
        <h4 className="font-medium">发表评论</h4>
        {replyTo && (
          <p className="text-sm text-[var(--color-muted-foreground)]">
            正在回复评论 #{replyTo}
            <Button type="button" variant="ghost" size="sm" onClick={() => setReplyTo(null)}>
              取消
            </Button>
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="nickname">昵称 *</Label>
            <Input id="nickname" placeholder="你的昵称" {...register('nickname')} />
            {errors.nickname && <p className="mt-1 text-sm text-red-500">{errors.nickname.message}</p>}
          </div>
          <div>
            <Label htmlFor="email">邮箱（可选）</Label>
            <Input id="email" type="email" placeholder="name@example.com" {...register('email')} />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
        </div>
        <div>
          <Label htmlFor="content">评论内容 *</Label>
          <Textarea id="content" rows={4} placeholder="写下你的想法..." {...register('content')} />
          {errors.content && <p className="mt-1 text-sm text-red-500">{errors.content.message}</p>}
        </div>
        {mutation.error && <p className="text-sm text-red-500">{mutation.error.message}</p>}
        {successMsg && <p className="text-sm text-green-600">{successMsg}</p>}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? '提交中...' : '发表评论'}
        </Button>
      </form>
    </section>
  )
}
