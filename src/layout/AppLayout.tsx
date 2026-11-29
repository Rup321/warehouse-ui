import { useState } from 'react'
import { AppShell, Burger, Group, NavLink, Text, Button } from '@mantine/core'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { Role } from '../api/types'

const NAV_ITEMS: { to: string; label: string; allow: Role[] }[] = [
  { to: '/map', label: 'Warehouse Map', allow: ['ADMIN', 'AUDITOR', 'TECHNICIAN'] },
  { to: '/shuttle', label: 'Shuttle Status', allow: ['ADMIN', 'AUDITOR', 'TECHNICIAN'] },
  { to: '/dashboard', label: 'Auditor Dashboard', allow: ['ADMIN', 'AUDITOR'] },
  { to: '/admin/users', label: 'User Management', allow: ['ADMIN'] },
]

export function AppLayout() {
  const [opened, setOpened] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!user) return <Outlet />

  const visibleItems = NAV_ITEMS.filter((item) => item.allow.includes(user.role))

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 220, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={() => setOpened((o) => !o)} hiddenFrom="sm" size="sm" />
            <Text fw={700}>Warehouse Management</Text>
          </Group>
          <Group>
            <Text size="sm" c="dimmed">
              {user.username} · {user.role}
            </Text>
            <Button size="xs" variant="light" onClick={logout}>
              Log out
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            component="button"
            label={item.label}
            active={location.pathname.startsWith(item.to)}
            onClick={() => {
              navigate(item.to)
              setOpened(false)
            }}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
