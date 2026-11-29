import { useEffect, useState } from 'react'
import { Alert, Loader, Paper, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend as RechartsLegend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { apiErrorMessage } from '../../api/client'
import { fetchDashboardHistory, fetchDashboardStats, fetchMovements } from '../../api/dashboard'
import type { DailyOccupancy, DashboardStats, Movement } from '../../api/types'

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [history, setHistory] = useState<DailyOccupancy[] | null>(null)
  const [movements, setMovements] = useState<Movement[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([fetchDashboardStats(), fetchDashboardHistory(), fetchMovements()])
      .then(([s, h, m]) => {
        setStats(s)
        setHistory(h)
        setMovements(m.results)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load dashboard.')))
  }, [])

  if (error) return <Alert color="red">{error}</Alert>
  if (!stats || !history || !movements) return <Loader />

  const today = history[history.length - 1]?.date

  return (
    <Stack>
      <Title order={2}>Auditor Dashboard</Title>
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <Paper withBorder p="md" radius="md">
          <Text size="sm" c="dimmed">
            Occupied
          </Text>
          <Title order={3}>{stats.occupied}</Title>
        </Paper>
        <Paper withBorder p="md" radius="md">
          <Text size="sm" c="dimmed">
            Free
          </Text>
          <Title order={3}>{stats.free}</Title>
        </Paper>
        <Paper withBorder p="md" radius="md">
          <Text size="sm" c="dimmed">
            Total storage locations
          </Text>
          <Title order={3}>{stats.total}</Title>
        </Paper>
      </SimpleGrid>

      <Paper withBorder p="md" radius="md">
        <Title order={4} mb="xs">
          Occupancy — last 7 days
        </Title>
        <Text size="xs" c="dimmed" mb="sm">
          {today} is today, computed live from current warehouse state. The other 6 days are reproducible
          seeded sample history (see DESIGN.md for how they're generated).
        </Text>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <RechartsLegend />
              <Bar dataKey="occupied" stackId="a" fill="#e03131" name="Occupied" />
              <Bar dataKey="free" stackId="a" fill="#2f9e44" name="Free" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Paper>

      <Paper withBorder p="md" radius="md">
        <Title order={4} mb="xs">
          Recent pallet movements
        </Title>
        <Table.ScrollContainer minWidth={600}>
          <Table striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Time</Table.Th>
                <Table.Th>Action</Table.Th>
                <Table.Th>Location</Table.Th>
                <Table.Th>Pallet</Table.Th>
                <Table.Th>Item</Table.Th>
                <Table.Th>Qty</Table.Th>
                <Table.Th>By</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {movements.map((m) => (
                <Table.Tr key={m.id}>
                  <Table.Td>{new Date(m.timestamp).toLocaleString()}</Table.Td>
                  <Table.Td>{m.action}</Table.Td>
                  <Table.Td>{m.location_code}</Table.Td>
                  <Table.Td>{m.pallet_number}</Table.Td>
                  <Table.Td>{m.item_name}</Table.Td>
                  <Table.Td>{m.quantity}</Table.Td>
                  <Table.Td>{m.performed_by ?? '—'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>
    </Stack>
  )
}
