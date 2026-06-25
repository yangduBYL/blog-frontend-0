import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { articleApi } from '@/lib/api'
import { cn } from '@/lib/utils'

interface LikeButtonProps {
  articleId: number
  slug: string
  initialLikeCount: number
}

const DOUBLE_CLICK_MS = 300

/** 单击点赞，双击取消；数字与状态实时更新 */
export function LikeButton({ articleId, slug, initialLikeCount }: LikeButtonProps) {
  const queryClient = useQueryClient()
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastClickRef = useRef(0)
  const [toast, setToast] = useState('')
  const [likeCount, setLikeCount] = useState(initialLikeCount)
  const [isLiked, setIsLiked] = useState(false)

  const { data: likedData } = useQuery({
    queryKey: ['like-status', articleId],
    queryFn: () => articleApi.likeStatus(articleId),
  })

  useEffect(() => {
    setLikeCount(initialLikeCount)
  }, [initialLikeCount])

  useEffect(() => {
    if (likedData?.data !== undefined) {
      setIsLiked(likedData.data)
    }
  }, [likedData])

  const syncCaches = (count: number, liked: boolean) => {
    queryClient.setQueryData(['like-status', articleId], {
      code: 200,
      message: 'success',
      data: liked,
    })
    queryClient.setQueriesData({ queryKey: ['article', slug] }, (old: unknown) => {
      const prev = old as { data?: { likeCount?: number } } | undefined
      if (!prev?.data) return old
      return { ...prev, data: { ...prev.data, likeCount: count } }
    })
    queryClient.invalidateQueries({ queryKey: ['articles'] })
  }

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 2500)
  }

  const likeMutation = useMutation({
    mutationFn: () => articleApi.like(articleId),
    onMutate: () => {
      setIsLiked(true)
      setLikeCount((c) => c + 1)
    },
    onSuccess: (res) => {
      setLikeCount(res.data.likeCount)
      setIsLiked(res.data.liked)
      syncCaches(res.data.likeCount, res.data.liked)
      if (res.data.message === '点赞成功') {
        showToast('点赞成功')
      }
    },
    onError: () => {
      setIsLiked(false)
      setLikeCount(initialLikeCount)
    },
  })

  const unlikeMutation = useMutation({
    mutationFn: () => articleApi.unlike(articleId),
    onMutate: () => {
      setIsLiked(false)
      setLikeCount((c) => Math.max(0, c - 1))
    },
    onSuccess: (res) => {
      setLikeCount(res.data.likeCount)
      setIsLiked(res.data.liked)
      syncCaches(res.data.likeCount, res.data.liked)
      showToast('已取消点赞')
    },
    onError: () => {
      setIsLiked(true)
      setLikeCount(initialLikeCount)
    },
  })

  const isPending = likeMutation.isPending || unlikeMutation.isPending

  const handleClick = () => {
    const now = Date.now()

    if (now - lastClickRef.current < DOUBLE_CLICK_MS) {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current)
        clickTimerRef.current = null
      }
      lastClickRef.current = 0
      if (isLiked && !isPending) {
        unlikeMutation.mutate()
      }
      return
    }

    lastClickRef.current = now
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null
      if (!isLiked && !isPending) {
        likeMutation.mutate()
      }
    }, DOUBLE_CLICK_MS)
  }

  return (
    <div className="relative inline-flex flex-col items-center">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleClick}
        disabled={isPending}
        className={cn(
          'gap-1 transition-all duration-200',
          isLiked && 'text-red-500 hover:text-red-600',
          isPending && 'opacity-70',
        )}
        title={isLiked ? '双击取消点赞' : '单击点赞'}
      >
        <Heart className={cn('h-4 w-4 transition-transform', isLiked && 'scale-110 fill-current')} />
        <span key={likeCount} className="tabular-nums">{likeCount}</span>
      </Button>
      {toast && (
        <span className="absolute top-full z-10 mt-1 whitespace-nowrap rounded-md bg-[var(--color-foreground)] px-2 py-1 text-xs text-[var(--color-background)] shadow-lg animate-in fade-in">
          {toast}
        </span>
      )}
    </div>
  )
}
