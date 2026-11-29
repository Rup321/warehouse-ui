import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { MantineProvider, createTheme } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { LoginPage } from './features/auth/LoginPage'
import { WarehouseMapPage } from './features/map/WarehouseMapPage'
import { ShuttlePage } from './features/shuttle/ShuttlePage'
import { UsersPage } from './features/users/UsersPage'
import { AppLayout } from './layout/AppLayout'

const theme = createTheme({ primaryColor: 'blue' })

export default function App() {
  return (
    <MantineProvider theme={theme}>
      <Notifications position="top-right" />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/map" replace />} />
              <Route
                path="/map"
                element={
                  <ProtectedRoute allow={['ADMIN', 'AUDITOR', 'TECHNICIAN']}>
                    <WarehouseMapPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shuttle"
                element={
                  <ProtectedRoute allow={['ADMIN', 'AUDITOR', 'TECHNICIAN']}>
                    <ShuttlePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allow={['ADMIN', 'AUDITOR']}>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allow={['ADMIN']}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </MantineProvider>
  )
}
