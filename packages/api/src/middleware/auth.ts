import jwt from 'jsonwebtoken'
import { JwtPayload } from '../types/domain'

type AuthSuccess = { ok: true; payload: JwtPayload }
type AuthFailure = { ok: false; error: string }
export type AuthResult = AuthSuccess | AuthFailure

export function verifyJwt(authHeader: string | undefined): AuthResult {
  if (!authHeader?.startsWith('Bearer ')) {
    return { ok: false, error: 'Missing or malformed Authorization header' }
  }

  const token = authHeader.slice(7)
  const secret = process.env.JWT_SECRET ?? 'dev-secret-change-me'

  try {
    const payload = jwt.verify(token, secret) as JwtPayload
    if (!payload.merchantId) {
      return { ok: false, error: 'Token missing merchantId claim' }
    }
    return { ok: true, payload }
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token'
    return { ok: false, error: message }
  }
}

export function isAdmin(payload: JwtPayload): boolean {
  return payload.merchantId === '*' && payload.role === 'admin'
}
