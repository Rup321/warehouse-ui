import { useState } from 'react'
import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core'
import { apiErrorMessage } from '../../api/client'
import { unloadPallet } from '../../api/pallets'
import type { Location } from '../../api/types'

export function PalletDetailModal({
  location,
  canOperate,
  onClose,
  onUnloaded,
}: {
  location: Location
  canOperate: boolean
  onClose: () => void
  onUnloaded: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pallet = location.pallet

  async function handleUnload() {
    setSubmitting(true)
    setError(null)
    try {
      await unloadPallet(location.code)
      onUnloaded()
    } catch (err) {
      setError(apiErrorMessage(err, 'Unload failed.'))
      setSubmitting(false)
    }
  }

  return (
    <Modal opened onClose={onClose} title={`Location ${location.code}`}>
      <Stack>
        {error && <Alert color="red">{error}</Alert>}
        {pallet ? (
          <Stack gap={4}>
            <Text>
              <strong>Pallet number:</strong> {pallet.pallet_number}
            </Text>
            <Text>
              <strong>Barcode:</strong> {pallet.barcode}
            </Text>
            <Text>
              <strong>Item:</strong> {pallet.item_name}
            </Text>
            <Text>
              <strong>Quantity:</strong> {pallet.quantity}
            </Text>
          </Stack>
        ) : (
          <Text c="dimmed">This location is free.</Text>
        )}

        {canOperate &&
          pallet &&
          (confirming ? (
            <Group>
              <Text size="sm">Unload this pallet back to A1?</Text>
              <Button color="red" loading={submitting} onClick={handleUnload}>
                Confirm Unload
              </Button>
              <Button variant="default" onClick={() => setConfirming(false)} disabled={submitting}>
                Cancel
              </Button>
            </Group>
          ) : (
            <Button color="red" variant="light" onClick={() => setConfirming(true)}>
              Unload
            </Button>
          ))}
      </Stack>
    </Modal>
  )
}
