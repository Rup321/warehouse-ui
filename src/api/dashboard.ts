import { apiClient } from './client'
import type { DailyOccupancy, DashboardStats, Movement, Paginated } from './types'

export function fetchDashboardStats() {
  return apiClient.get<DashboardStats>('/api/dashboard/stats/').then((r) => r.data)
}

export function fetchDashboardHistory() {
  return apiClient.get<DailyOccupancy[]>('/api/dashboard/history/').then((r) => r.data)
}

export function fetchMovements() {
  return apiClient.get<Paginated<Movement>>('/api/dashboard/movements/').then((r) => r.data)
}
