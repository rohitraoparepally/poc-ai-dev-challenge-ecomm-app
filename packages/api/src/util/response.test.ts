import { ok, created, badRequest, unauthorized, forbidden, notFound, internalError } from './response'

describe('response helpers', () => {
  it('ok returns 200 with body', () => {
    const result = ok({ foo: 'bar' })
    expect(result.statusCode).toBe(200)
    expect(JSON.parse(result.body)).toEqual({ foo: 'bar' })
  })

  it('ok accepts a custom status code', () => {
    expect(ok({}, 202).statusCode).toBe(202)
  })

  it('created returns 201', () => {
    expect(created({}).statusCode).toBe(201)
  })

  it.each([
    [badRequest('bad'), 400],
    [unauthorized('unauth'), 401],
    [forbidden('forbidden'), 403],
    [notFound('not found'), 404],
    [internalError('err'), 500],
  ])('error helper returns correct status', (result, expected) => {
    expect(result.statusCode).toBe(expected)
    expect(JSON.parse(result.body)).toHaveProperty('error')
  })
})
