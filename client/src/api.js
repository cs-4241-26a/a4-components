//api -> http://localhost:3000

const API = '/api/todos'

export async function fetchTodos() {
  const res = await fetch(API)
  if (!res.ok) throw new Error('Failed to load todos')
  return res.json()
}

export async function addTodo(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Could not add task')
  }
  return res.json()
}

export async function deleteTodo(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Could not delete')
  return res.json()
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
