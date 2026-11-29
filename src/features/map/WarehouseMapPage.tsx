import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Group, Loader, SimpleGrid, Stack, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { apiErrorMessage } from '../../api/client'
import { fetchLocations } from '../../api/locations'
import type { Location } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { usePolling } from '../../hooks/usePolling'
import { Legend } from './Legend'
import { LoadDialog } from './LoadDialog'
import { LocationCell } from './LocationCell'
import { PalletDetailModal } from './PalletDetailModal'

const COLUMNS = ['A', 'B', 'C', 'D', 'E']
const ROWS = [1, 2, 3, 4, 5]
const POLL_INTERVAL_MS = 4000 // keeps changes from other sessions visible within the brief's 5s requirement

export function WarehouseMapPage() {
  const { user } = useAuth()
  const [locations, setLocations] = useState<Location[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Location | null>(null)
  const [loadOpen, setLoadOpen] = useState(false)

  const canOperate = user?.role === 'ADMIN' || user?.role === 'TECHNICIAN'

  const refresh = useCallback(() => {
    fetchLocations()
      .then((data) => {
        setLocations(data)
        setError(null)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the warehouse map.')))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  usePolling(refresh, POLL_INTERVAL_MS)

  function handleSelect(loc: Location) {
    if (loc.is_transfer_point) return
    setSelected(loc)
  }

  function afterOperation(message: string) {
    notifications.show({ color: 'green', message })
    refresh()
  }

  if (error) return <Alert color="red">{error}</Alert>
  if (!locations) return <Loader />

  const freeLocations = locations.filter((l) => !l.is_transfer_point && l.status === 'FREE')

  return (
    <Stack>
      <Group justify="space-between" wrap="wrap">
        <Title order={2}>Warehouse Map</Title>
        {canOperate && (
          <Button onClick={() => setLoadOpen(true)} disabled={freeLocations.length === 0}>
            Load Pallet
          </Button>
        )}
      </Group>
      <Legend />
      <SimpleGrid cols={5} spacing="xs" style={{ maxWidth: 560 }}>
        {ROWS.map((row) =>
          COLUMNS.map((col) => {
            const code = `${col}${row}`
            const loc = locations.find((l) => l.code === code)
            return loc ? <LocationCell key={code} location={loc} onSelect={handleSelect} /> : <div key={code} />
          }),
        )}
      </SimpleGrid>

      {selected && (
        <PalletDetailModal
          location={selected}
          canOperate={canOperate}
          onClose={() => setSelected(null)}
          onUnloaded={() => {
            const code = selected.code
            setSelected(null)
            afterOperation(`Pallet unloaded from ${code}.`)
          }}
        />
      )}

      {loadOpen && (
        <LoadDialog
          freeLocations={freeLocations}
          onClose={() => setLoadOpen(false)}
          onLoaded={(loc) => {
            setLoadOpen(false)
            afterOperation(`Pallet loaded into ${loc.code}.`)
          }}
        />
      )}
    </Stack>
  )
}
