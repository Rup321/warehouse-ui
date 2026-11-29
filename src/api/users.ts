import { apiClient } from './client'
import type { ManagedUser, Role } from './types'

export function fetchUsers() {
  return apiClient.get<ManagedUser[]>('/api/users/').then((r) => r.data)
}

export function createUser(payload: { username: string; password: string; role: Role }) {
  return apiClient.post<ManagedUser>('/api/users/', payload).then((r) => r.data)
}

export function updateUser(
  id: number,
  payload: Partial<{ role: Role; is_active: boolean; password: string }>,
) {
  return apiClient.patch<ManagedUser>(`/api/users/${id}/`, payload).then((r) => r.data)
}

export function deactivateUser(id: number) {
  return apiClient.delete(`/api/users/${id}/`)
}
