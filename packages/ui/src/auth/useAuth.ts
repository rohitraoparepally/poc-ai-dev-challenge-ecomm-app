import { useCallback, useMemo } from 'react'

export interface AuthPayload {
  merchantId: string
  name: string
  role?: string
}

function decodePayload(token: string): AuthPayload | null {
  try {
    const [, payload] = token.split('.')
    // Restore base64url padding before decoding
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(
      Math.ceil(payload.length / 4) * 4, '='
    )
    const decoded = JSON.parse(atob(padded)) as AuthPayload
    return decoded
  } catch {
    return null
  }
}

export function useAuth() {
  const token = localStorage.getItem('token') ?? ''
  const payload = useMemo(() => (token ? decodePayload(token) : null), [token])
  const isAdmin = payload?.role === 'admin'

  const signIn = useCallback((newToken: string) => {
    localStorage.setItem('token', newToken)
    window.location.href = decodePayload(newToken)?.role === 'admin' ? '/admin' : '/merchant'
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem('token')
    window.location.href = '/'
  }, [])

  return { token, payload, isAdmin, signIn, signOut }
}
