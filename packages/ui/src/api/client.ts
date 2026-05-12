const BASE = '/api'

function getToken(): string {
  return localStorage.getItem('token') ?? ''
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(init.headers ?? {}),
    },
  })

  const text = await res.text()
  let data: T = {} as T
  if (text) {
    try {
      data = JSON.parse(text) as T
    } catch {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      throw new Error('Invalid response from server')
    }
  }

  if (!res.ok) {
    const err = (data as { error?: string }).error ?? `HTTP ${res.status}`
    throw new Error(err)
  }

  return data
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(body) })
}
