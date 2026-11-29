import { useEffect, useState } from 'react'
import { Alert, Badge, Loader, Paper, Stack, Text, Title } from '@mantine/core'
import { apiErrorMessage } from '../../api/client'
import { fetchShuttle } from '../../api/shuttle'
import type { Shuttle } from '../../api/types'

const POLL_INTERVAL_MS = 10000

export function ShuttlePage() {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    function load() {
      fetchShuttle()
        .then((data) => active && setShuttle(data))
        .catch((err) => active && setError(apiErrorMessage(err, 'Could not load shuttle status.')))
    }
    load()
    const id = setInterval(load, POLL_INTERVAL_MS)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [])

  if (error) return <Alert color="red">{error}</Alert>
  if (!shuttle) return <Loader />

  return (
    <Stack maw={420}>
      <Title order={2}>Shuttle Status</Title>
      <Paper withBorder p="md" radius="md">
        <Stack gap="xs">
          <Text>
            <strong>Identifier:</strong> {shuttle.identifier}
          </Text>
          <Text>
            <strong>Status:</strong> <Badge>{shuttle.status}</Badge>
          </Text>
          <Text>
            <strong>Battery:</strong> {shuttle.battery_percentage}%
          </Text>
        </Stack>
      </Paper>
    </Stack>
  )
}
