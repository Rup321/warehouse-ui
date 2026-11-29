import { useState } from 'react'
import { Alert, Button, Modal, NumberInput, Select, Stack, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { apiErrorMessage } from '../../api/client'
import { loadPallet } from '../../api/pallets'
import type { Location } from '../../api/types'

export function LoadDialog({
  freeLocations,
  onClose,
  onLoaded,
}: {
  freeLocations: Location[]
  onClose: () => void
  onLoaded: (location: Location) => void
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    initialValues: {
      pallet_number: '',
      barcode: '',
      item_name: '',
      quantity: 1,
      location_code: freeLocations[0]?.code ?? '',
    },
    validate: {
      pallet_number: (v) => (v.trim() ? null : 'Required'),
      barcode: (v) => (v.trim() ? null : 'Required'),
      item_name: (v) => (v.trim() ? null : 'Required'),
      quantity: (v) => (v > 0 ? null : 'Must be greater than 0'),
      location_code: (v) => (v ? null : 'Select a destination'),
    },
  })

  async function handleSubmit(values: typeof form.values) {
    setSubmitting(true)
    setError(null)
    try {
      const location = await loadPallet(values)
      onLoaded(location)
    } catch (err) {
      setError(apiErrorMessage(err, 'Load failed.'))
      setSubmitting(false)
    }
  }

  return (
    <Modal opened onClose={onClose} title="Load Pallet">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          {error && <Alert color="red">{error}</Alert>}
          <TextInput label="Pallet number" required {...form.getInputProps('pallet_number')} />
          <TextInput label="Barcode" required {...form.getInputProps('barcode')} />
          <TextInput label="Item / product name" required {...form.getInputProps('item_name')} />
          <NumberInput label="Quantity" required min={1} {...form.getInputProps('quantity')} />
          <Select
            label="Destination storage location"
            required
            allowDeselect={false}
            data={freeLocations.map((l) => l.code)}
            {...form.getInputProps('location_code')}
          />
          <Button type="submit" loading={submitting} fullWidth>
            Load
          </Button>
        </Stack>
      </form>
    </Modal>
  )
}
