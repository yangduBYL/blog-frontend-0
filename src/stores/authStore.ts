import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  username: string | null
  nickname: string | null
  avatar: string | null
  setAuth: (data: {
    accessToken: string
    refreshToken: string
    username: string
    nickname: string
    avatar?: string
  }) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      username: null,
      nickname: null,
      avatar: null,
      setAuth: (data) => set(data),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          username: null,
          nickname: null,
          avatar: null,
        }),
      isAuthenticated: () => !!get().accessToken,
    }),
    { name: 'blog-auth' },
  ),
)
