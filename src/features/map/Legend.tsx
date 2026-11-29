import { Badge, Group, Text } from '@mantine/core'

export function Legend() {
  return (
    <Group gap="lg" wrap="wrap">
      <Group gap={6}>
        <Badge color="green" size="sm">
          FREE
        </Badge>
        <Text size="sm">Empty storage location</Text>
      </Group>
      <Group gap={6}>
        <Badge color="red" size="sm">
          OCCUPIED
        </Badge>
        <Text size="sm">Pallet stored — click to view details</Text>
      </Group>
      <Group gap={6}>
        <Badge color="blue" size="sm">
          TRANSFER POINT
        </Badge>
        <Text size="sm">A1 — pallets enter/leave the warehouse here</Text>
      </Group>
    </Group>
  )
}
