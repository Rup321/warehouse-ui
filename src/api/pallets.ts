import { apiClient } from './client'
import type { LoadPalletRequest, Location } from './types'

export function loadPallet(payload: LoadPalletRequest) {
  return apiClient.post<{ location: Location }>('/api/pallets/load/', payload).then((r) => r.data.location)
}

export function unloadPallet(locationCode: string) {
  return apiClient
    .post<{ location: Location }>('/api/pallets/unload/', { location_code: locationCode })
    .then((r) => r.data.location)
}
