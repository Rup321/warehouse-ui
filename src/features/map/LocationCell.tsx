import { Badge, Paper, Stack, Text } from '@mantine/core'
import type { Location } from '../../api/types'

export function LocationCell({
  location,
  onSelect,
}: {
  location: Location
  onSelect: (loc: Location) => void
}) {
  if (location.is_transfer_point) {
    return (
      <Paper withBorder p="xs" radius="md" bg="blue.1" ta="center">
        <Stack gap={2} align="center">
          <Text fw={700} size="sm">
            {location.code}
          </Text>
          <Badge color="blue" size="xs">
            TRANSFER POINT
          </Badge>
        </Stack>
      </Paper>
    )
  }

  const occupied = location.status === 'OCCUPIED'

  return (
    <Paper
      withBorder
      p="xs"
      radius="md"
      bg={occupied ? 'red.1' : 'green.1'}
      ta="center"
      onClick={() => onSelect(location)}
      style={{ cursor: occupied ? 'pointer' : 'default' }}
      role={occupied ? 'button' : undefined}
      tabIndex={occupied ? 0 : undefined}
    >
      <Stack gap={2} align="center">
        <Text fw={700} size="sm">
          {location.code}
        </Text>
        <Badge color={occupied ? 'red' : 'green'} size="xs">
          {occupied ? 'OCCUPIED' : 'FREE'}
        </Badge>
      </Stack>
    </Paper>
  )
}
