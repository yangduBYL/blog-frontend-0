import axios, { type AxiosInstance } from 'axios'
import { useAuthStore } from '@/stores/authStore'

function createResponseInterceptor(instance: AxiosInstance, options: { logoutOn401?: boolean }) {
  instance.interceptors.response.use(
    (response) => {
      const result = response.data
      if (result.code !== 200) {
        return Promise.reject(new Error(result.message || '请求失败'))
      }
      return result
    },
    (error) => {
      const message = error.response?.data?.message || error.message || '网络错误'
      if (options.logoutOn401 && error.response?.status === 401) {
        useAuthStore.getState().logout()
        if (window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/login')) {
          window.location.href = '/admin/login'
        }
      }
      return Promise.reject(new Error(message))
    },
  )
}

/** 游客端 API：不携带 JWT，401 不触发登出 */
export const publicClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

createResponseInterceptor(publicClient, { logoutOn401: false })

/** 管理端 API：携带 JWT，401 时清除登录态 */
export const adminClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

adminClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

createResponseInterceptor(adminClient, { logoutOn401: true })

export default publicClient
