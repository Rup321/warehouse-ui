import { type FormEvent, useEffect, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Group,
  Loader,
  Modal,
  PasswordInput,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { apiErrorMessage } from '../../api/client'
import { createUser, deactivateUser, fetchUsers, updateUser } from '../../api/users'
import type { ManagedUser, Role } from '../../api/types'

const ROLES: Role[] = ['ADMIN', 'AUDITOR', 'TECHNICIAN']

export function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [resetTarget, setResetTarget] = useState<ManagedUser | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<ManagedUser | null>(null)

  function refresh() {
    fetchUsers()
      .then(setUsers)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load users.')))
  }

  useEffect(() => {
    refresh()
  }, [])

  async function handleRoleChange(target: ManagedUser, role: Role) {
    try {
      await updateUser(target.id, { role })
      notifications.show({ color: 'green', message: `${target.username} is now ${role}.` })
      refresh()
    } catch (err) {
      notifications.show({ color: 'red', message: apiErrorMessage(err, 'Could not update role.') })
    }
  }

  async function handleDeactivate(target: ManagedUser) {
    try {
      await deactivateUser(target.id)
      notifications.show({ color: 'green', message: `${target.username} deactivated.` })
      setConfirmDeactivate(null)
      refresh()
    } catch (err) {
      notifications.show({ color: 'red', message: apiErrorMessage(err, 'Could not deactivate user.') })
    }
  }

  if (error) return <Alert color="red">{error}</Alert>
  if (!users) return <Loader />

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>User Management</Title>
        <Button onClick={() => setCreateOpen(true)}>Create user</Button>
      </Group>

      <Table.ScrollContainer minWidth={520}>
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Username</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {users.map((u) => (
              <Table.Tr key={u.id}>
                <Table.Td>{u.username}</Table.Td>
                <Table.Td>
                  <Select
                    size="xs"
                    data={ROLES}
                    value={u.role}
                    onChange={(value) => value && handleRoleChange(u, value as Role)}
                    w={140}
                    allowDeselect={false}
                  />
                </Table.Td>
                <Table.Td>
                  <Badge color={u.is_active ? 'green' : 'gray'}>{u.is_active ? 'Active' : 'Deactivated'}</Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Button size="xs" variant="light" onClick={() => setResetTarget(u)}>
                      Reset password
                    </Button>
                    {u.is_active && (
                      <Button size="xs" color="red" variant="light" onClick={() => setConfirmDeactivate(u)}>
                        Deactivate
                      </Button>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      {createOpen && (
        <CreateUserModal
          onClose={() => setCreateOpen(false)}
          onCreated={() => {
            setCreateOpen(false)
            refresh()
          }}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} onReset={() => setResetTarget(null)} />
      )}

      {confirmDeactivate && (
        <Modal opened onClose={() => setConfirmDeactivate(null)} title="Confirm deactivation">
          <Stack>
            <Text>Deactivate {confirmDeactivate.username}? They will no longer be able to log in.</Text>
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setConfirmDeactivate(null)}>
                Cancel
              </Button>
              <Button color="red" onClick={() => handleDeactivate(confirmDeactivate)}>
                Deactivate
              </Button>
            </Group>
          </Stack>
        </Modal>
      )}
    </Stack>
  )
}

function CreateUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const form = useForm({
    initialValues: { username: '', password: '', role: 'TECHNICIAN' as Role },
    validate: {
      username: (v) => (v.trim() ? null : 'Required'),
      password: (v) => (v.length >= 8 ? null : 'At least 8 characters'),
    },
  })

  async function handleSubmit(values: typeof form.values) {
    setSubmitting(true)
    setError(null)
    try {
      await createUser(values)
      onCreated()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create user.'))
      setSubmitting(false)
    }
  }

  return (
    <Modal opened onClose={onClose} title="Create user">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          {error && <Alert color="red">{error}</Alert>}
          <TextInput label="Username" required {...form.getInputProps('username')} />
          <PasswordInput label="Password" required {...form.getInputProps('password')} />
          <Select label="Role" data={ROLES} required {...form.getInputProps('role')} allowDeselect={false} />
          <Button type="submit" loading={submitting} fullWidth>
            Create
          </Button>
        </Stack>
      </form>
    </Modal>
  )
}

function ResetPasswordModal({
  user,
  onClose,
  onReset,
}: {
  user: ManagedUser
  onClose: () => void
  onReset: () => void
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      setError('At least 8 characters')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await updateUser(user.id, { password })
      notifications.show({ color: 'green', message: `Password reset for ${user.username}.` })
      onReset()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not reset password.'))
      setSubmitting(false)
    }
  }

  return (
    <Modal opened onClose={onClose} title={`Reset password for ${user.username}`}>
      <form onSubmit={handleSubmit}>
        <Stack>
          {error && <Alert color="red">{error}</Alert>}
          <PasswordInput
            label="New password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            required
          />
          <Button type="submit" loading={submitting} fullWidth>
            Reset
          </Button>
        </Stack>
      </form>
    </Modal>
  )
}
