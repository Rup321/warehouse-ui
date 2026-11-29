export type Role = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN'

export interface CurrentUser {
  id: number
  username: string
  role: Role
}

export interface LoginResponse {
  access: string
  refresh: string
  user: CurrentUser
}

export type LocationStatus = 'FREE' | 'OCCUPIED'

export interface PalletSummary {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
}

export interface Location {
  code: string
  row: number
  col: string
  is_transfer_point: boolean
  status: LocationStatus
  pallet: PalletSummary | null
}

export interface LoadPalletRequest {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  location_code: string
}

export interface UnloadPalletRequest {
  location_code: string
}

export interface Shuttle {
  identifier: string
  status: 'IDLE' | 'BUSY' | 'CHARGING' | 'ERROR'
  battery_percentage: number
}

export interface DashboardStats {
  occupied: number
  free: number
  total: number
}

export interface DailyOccupancy {
  date: string
  occupied: number
  free: number
}

export interface Movement {
  id: number
  action: 'LOAD' | 'UNLOAD'
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  location_code: string
  performed_by: string | null
  timestamp: string
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ManagedUser {
  id: number
  username: string
  role: Role
  is_active: boolean
}

export interface ApiErrorBody {
  detail?: string
  [field: string]: unknown
}
