import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

const ACCESS_KEY = 'warehouse.access'
const REFRESH_KEY = 'warehouse.refresh'

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_KEY, access)
    localStorage.setItem(REFRESH_KEY, refresh)
  },
  setAccess: (access: string) => localStorage.setItem(ACCESS_KEY, access),
  clear: () => {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

/** Called by AuthContext so a failed silent refresh can log the user out. */
let onAuthExpired: (() => void) | null = null
export function registerAuthExpiredHandler(handler: () => void) {
  onAuthExpired = handler
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean
}

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refresh = tokenStorage.getRefresh()
  if (!refresh) return null
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ access: string }>(`${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh/`, { refresh })
      .then((res) => {
        tokenStorage.setAccess(res.data.access)
        return res.data.access
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    if (error.response?.status === 401 && config && !config._retried) {
      config._retried = true
      const newAccess = await refreshAccessToken()
      if (newAccess) {
        config.headers.set('Authorization', `Bearer ${newAccess}`)
        return apiClient(config)
      }
      tokenStorage.clear()
      onAuthExpired?.()
    }
    return Promise.reject(error)
  },
)

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined
    if (data?.detail && typeof data.detail === 'string') return data.detail
    if (data) {
      const firstField = Object.values(data).find((v) => Array.isArray(v) && v.length > 0) as
        | string[]
        | undefined
      if (firstField) return firstField[0]
    }
  }
  return fallback
}
