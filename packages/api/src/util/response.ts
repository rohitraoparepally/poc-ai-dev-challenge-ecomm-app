import { APIGatewayProxyResult } from 'aws-lambda'

const json = (body: unknown): string => JSON.stringify(body)

const headers = { 'Content-Type': 'application/json' }

export const ok = (body: unknown, statusCode = 200): APIGatewayProxyResult => ({
  statusCode,
  headers,
  body: json(body),
})

export const created = (body: unknown): APIGatewayProxyResult => ok(body, 201)

export const badRequest = (message: string): APIGatewayProxyResult => ({
  statusCode: 400,
  headers,
  body: json({ error: message }),
})

export const unauthorized = (message: string): APIGatewayProxyResult => ({
  statusCode: 401,
  headers,
  body: json({ error: message }),
})

export const forbidden = (message: string): APIGatewayProxyResult => ({
  statusCode: 403,
  headers,
  body: json({ error: message }),
})

export const notFound = (message: string): APIGatewayProxyResult => ({
  statusCode: 404,
  headers,
  body: json({ error: message }),
})

export const tooManyRequests = (
  message: string,
  details?: Record<string, unknown>,
): APIGatewayProxyResult => ({
  statusCode: 429,
  headers,
  body: json({ error: message, ...details }),
})

export const internalError = (message: string): APIGatewayProxyResult => ({
  statusCode: 500,
  headers,
  body: json({ error: message }),
})
