import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { BookOpen, LogIn, User, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { adminApi } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

type IdentityMode = 'guest' | 'developer'

const schema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
})

type FormData = z.infer<typeof schema>

/** 身份选择页：游客浏览 vs 开发者登录 */
export default function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialMode = searchParams.get('mode') === 'developer' ? 'developer' : 'guest'
  const from = searchParams.get('from') || '/'
  const [mode, setMode] = useState<IdentityMode>(initialMode)
  const setAuth = useAuthStore((s) => s.setAuth)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => adminApi.login(data.username, data.password),
    onSuccess: (res) => {
      setAuth(res.data)
      const adminFrom = from.startsWith('/admin') ? from : '/admin'
      navigate(adminFrom, { replace: true })
    },
  })

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-background)] p-4">
      <div className="mb-8 text-center">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Blog<span className="text-[var(--color-primary)]">.</span>
        </Link>
        <h1 className="mt-4 text-xl font-semibold">选择你的访问身份</h1>
        <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
          游客可浏览与评论；开发者可登录管理后台
        </p>
      </div>

      <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
        <Card
          className={cn(
            'cursor-pointer transition-all hover:shadow-md',
            mode === 'guest' && 'ring-2 ring-[var(--color-primary)]',
          )}
          onClick={() => setMode('guest')}
        >
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)]">
              <User className="h-5 w-5 text-[var(--color-primary)]" />
            </div>
            <CardTitle>游客身份</CardTitle>
            <CardDescription>浏览文章、阅读详情、发表评论，无需登录</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="mb-4 space-y-1 text-sm text-[var(--color-muted-foreground)]">
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                阅读全部公开文章
              </li>
              <li>· 点赞与评论互动</li>
            </ul>
            <Link to="/" className="block">
              <Button className="w-full" variant={mode === 'guest' ? 'default' : 'outline'}>
                以游客身份继续浏览
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card
          className={cn(
            'transition-all hover:shadow-md',
            mode === 'developer' && 'ring-2 ring-[var(--color-primary)]',
          )}
          onClick={() => setMode('developer')}
        >
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)]">
              <Wrench className="h-5 w-5 text-[var(--color-primary)]" />
            </div>
            <CardTitle>开发者身份</CardTitle>
            <CardDescription>登录后进入管理后台，编写与管理文章</CardDescription>
          </CardHeader>
          <CardContent>
            {mode === 'developer' ? (
              <form
                onSubmit={(e) => {
                  e.stopPropagation()
                  handleSubmit((data) => mutation.mutate(data))(e)
                }}
                className="space-y-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div>
                  <Label htmlFor="username">用户名</Label>
                  <Input id="username" autoComplete="username" {...register('username')} />
                  {errors.username && (
                    <p className="mt-1 text-xs text-red-500">{errors.username.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="password">密码</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    {...register('password')}
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
                  )}
                </div>
                {mutation.error && (
                  <p className="text-xs text-red-500">{mutation.error.message}</p>
                )}
                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  <LogIn className="h-4 w-4" />
                  {mutation.isPending ? '登录中...' : '开发者登录'}
                </Button>
                <p className="text-center text-xs text-[var(--color-muted-foreground)]">
                  默认账号 admin / 123456
                </p>
              </form>
            ) : (
              <Button className="w-full" variant="outline" onClick={() => setMode('developer')}>
                <LogIn className="h-4 w-4" />
                切换到开发者登录
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="mt-8 text-sm text-[var(--color-muted-foreground)]">
        <Link to="/" className="text-[var(--color-primary)] hover:underline">
          跳过，直接进入首页
        </Link>
      </p>
    </div>
  )
}
