import jwt from 'jsonwebtoken'
import { verifyJwt, isAdmin } from './auth'

beforeEach(() => {
  process.env.JWT_SECRET = 'test-secret'
})

afterEach(() => {
  delete process.env.JWT_SECRET
})

const mintToken = (payload: object, secret?: string) =>
  jwt.sign(payload, secret ?? process.env.JWT_SECRET ?? 'test-secret')

describe('verifyJwt', () => {
  it('returns ok with payload for a valid merchant token', () => {
    const token = mintToken({ merchantId: 'acme', name: 'Acme Corp' })
    const result = verifyJwt(`Bearer ${token}`)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.payload.merchantId).toBe('acme')
      expect(result.payload.name).toBe('Acme Corp')
    }
  })

  it('returns ok with payload for a valid admin token', () => {
    const token = mintToken({ merchantId: '*', name: 'Admin', role: 'admin' })
    const result = verifyJwt(`Bearer ${token}`)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.payload.merchantId).toBe('*')
      expect(result.payload.role).toBe('admin')
    }
  })

  it('returns error when Authorization header is missing', () => {
    const result = verifyJwt(undefined)
    expect(result.ok).toBe(false)
  })

  it('returns error when header does not start with Bearer', () => {
    const result = verifyJwt('Token abc123')
    expect(result.ok).toBe(false)
  })

  it('returns error for an invalid signature', () => {
    const token = mintToken({ merchantId: 'acme', name: 'Acme' }, 'wrong-secret')
    const result = verifyJwt(`Bearer ${token}`)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toBe('Invalid token')
  })

  it('returns error for an expired token', () => {
    const expiredToken = jwt.sign(
      { merchantId: 'acme', name: 'Acme' },
      process.env.JWT_SECRET ?? 'test-secret',
      { expiresIn: -1 },
    )
    const result = verifyJwt(`Bearer ${expiredToken}`)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toBe('Token expired')
  })

  it('returns error when token is missing merchantId claim', () => {
    const token = mintToken({ name: 'No ID' })
    const result = verifyJwt(`Bearer ${token}`)
    expect(result.ok).toBe(false)
  })
})

describe('isAdmin', () => {
  it('returns true for admin payload', () => {
    expect(isAdmin({ merchantId: '*', name: 'Admin', role: 'admin' })).toBe(true)
  })

  it('returns false for merchant payload', () => {
    expect(isAdmin({ merchantId: 'acme', name: 'Acme' })).toBe(false)
  })
})
