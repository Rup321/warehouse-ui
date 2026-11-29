import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/auth'
import { registerAuthExpiredHandler, tokenStorage } from '../api/client'
import type { CurrentUser } from '../api/types'

interface AuthContextValue {
  user: CurrentUser | null
  initializing: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [initializing, setInitializing] = useState(true)

  const logout = useCallback(() => {
    const refresh = tokenStorage.getRefresh()
    tokenStorage.clear()
    setUser(null)
    if (refresh) {
      logoutRequest(refresh).catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    registerAuthExpiredHandler(() => setUser(null))
  }, [])

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setInitializing(false)
      return
    }
    fetchCurrentUser()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setInitializing(false))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const data = await loginRequest(username, password)
    tokenStorage.set(data.access, data.refresh)
    setUser(data.user)
  }, [])

  const value = useMemo(() => ({ user, initializing, login, logout }), [user, initializing, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
