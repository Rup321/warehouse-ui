import { apiClient } from './client'
import type { Location } from './types'

export function fetchLocations() {
  return apiClient.get<Location[]>('/api/locations/').then((r) => r.data)
}

export function fetchLocation(code: string) {
  return apiClient.get<Location>(`/api/locations/${code}/`).then((r) => r.data)
}
