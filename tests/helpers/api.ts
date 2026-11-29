/** Direct API helpers for test setup/assertions (e.g. finding a free
 * location before driving the UI's Load dialog). Reads API_BASE_URL like
 * the evaluator's harness does. */

const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000'

export async function apiLogin(username: string, password: string): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error(`API login failed: ${res.status}`)
  const data = await res.json()
  return data.access
}

export async function findFreeLocationCode(accessToken: string): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/api/locations/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const locations: { code: string; is_transfer_point: boolean; status: string }[] = await res.json()
  const free = locations.find((l) => !l.is_transfer_point && l.status === 'FREE')
  if (!free) throw new Error('No free storage location available for test setup.')
  return free.code
}
