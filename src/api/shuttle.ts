import { apiClient } from './client'
import type { Shuttle } from './types'

export function fetchShuttle() {
  return apiClient.get<Shuttle>('/api/shuttle/').then((r) => r.data)
}
