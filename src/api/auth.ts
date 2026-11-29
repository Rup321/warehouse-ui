import { apiClient } from './client'
import type { CurrentUser, LoginResponse } from './types'

export function login(username: string, password: string) {
  return apiClient.post<LoginResponse>('/api/auth/login/', { username, password }).then((r) => r.data)
}

export function logout(refresh: string) {
  return apiClient.post('/api/auth/logout/', { refresh })
}

export function fetchCurrentUser() {
  return apiClient.get<CurrentUser>('/api/auth/me/').then((r) => r.data)
}
