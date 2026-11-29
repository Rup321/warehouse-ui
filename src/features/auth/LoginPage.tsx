import { type FormEvent, useState } from 'react'
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { apiErrorMessage } from '../../api/client'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/map" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(username, password)
      navigate('/map')
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid username or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Center h="100vh" px="md">
      <Paper withBorder shadow="sm" p="xl" radius="md" w={360}>
        <form onSubmit={handleSubmit}>
          <Stack>
            <Title order={2} ta="center">
              Warehouse Login
            </Title>
            {error && <Alert color="red">{error}</Alert>}
            <TextInput
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.currentTarget.value)}
              required
              autoFocus
            />
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              required
            />
            <Button type="submit" loading={submitting} fullWidth>
              Log in
            </Button>
            <Text size="xs" c="dimmed" ta="center">
              Demo accounts: demo_admin / demo_auditor / demo_technician
            </Text>
          </Stack>
        </form>
      </Paper>
    </Center>
  )
}
