import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Alert, Center, Stack, Text } from '@mantine/core'
import { useAuth } from './AuthContext'
import type { Role } from '../api/types'

/** Route guard: unauthenticated -> redirect to /login; wrong role -> permission-denied state. */
export function ProtectedRoute({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const { user, initializing } = useAuth()

  if (initializing) return null
  if (!user) return <Navigate to="/login" replace />

  if (!allow.includes(user.role)) {
    return (
      <Center h="60vh">
        <Stack align="center" maw={420}>
          <Alert color="red" title="Not permitted" w="100%">
            <Text>Your role ({user.role}) does not have access to this page.</Text>
          </Alert>
        </Stack>
      </Center>
    )
  }

  return <>{children}</>
}
