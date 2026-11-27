import axios from 'axios'
import { clearSession, isAuthenticated, useAuth } from '../stores/auth'

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

const { token } = useAuth()

http.interceptors.request.use((config) => {
  if (isAuthenticated() && token.value) {
    config.headers.Authorization = `Bearer ${token.value}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearSession()
      if (window.location.pathname !== '/login') {
        const current = `${window.location.pathname}${window.location.search}`
        window.location.replace(`/login?redirect=${encodeURIComponent(current)}`)
      }
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown, fallback = '操作失败，请稍后重试'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined
    if (data?.message) return data.message
    if (data?.error) return data.error
    if (!error.response) return '无法连接服务器，请检查后端服务是否正常运行'
  }
  return fallback
}

export default http
