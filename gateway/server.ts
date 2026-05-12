import express, { Request, Response } from 'express'
import type { APIGatewayProxyEvent, APIGatewayProxyHandler, APIGatewayProxyResult, Context } from 'aws-lambda'
import * as handlers from '../packages/api/src/handlers'

const app = express()
const PORT = process.env.GATEWAY_PORT ?? 3000

const DOCKER = process.env.DOCKER_MODE !== 'false'
const RIE_BASE = process.env.RIE_BASE ?? 'http://localhost'

const LAMBDA_PORTS: Record<string, number> = {
  'GET /merchant/:id/products/search': 9002,
  'GET /merchant/:id/products':        9001,
  'GET /merchant/:id/orders':          9003,
  'POST /merchant/:id/order':          9004,
  'GET /admin/merchants/:id':          9006,
  'GET /admin/merchants':              9005,
  'POST /admin/merchants/:id/suspend': 9007,
  'GET /reports/orders/summary':       9008,
  'GET /reports/products/top':         9009,
}

const LAMBDA_HANDLERS: Record<string, APIGatewayProxyHandler> = {
  'GET /merchant/:id/products/search': handlers.searchProducts,
  'GET /merchant/:id/products':        handlers.listProducts,
  'GET /merchant/:id/orders':          handlers.listOrders,
  'POST /merchant/:id/order':          handlers.placeOrder,
  'GET /admin/merchants/:id':          handlers.getMerchant,
  'GET /admin/merchants':              handlers.listMerchants,
  'POST /admin/merchants/:id/suspend': handlers.suspendMerchant,
  'GET /reports/orders/summary':       handlers.orderSummary,
  'GET /reports/products/top':         handlers.topProducts,
}

app.use(express.json())

app.get('/merchant/:id/products/search', (req, res) => invoke(req, res, 'GET /merchant/:id/products/search'))
app.get('/merchant/:id/products',        (req, res) => invoke(req, res, 'GET /merchant/:id/products'))
app.get('/merchant/:id/orders',          (req, res) => invoke(req, res, 'GET /merchant/:id/orders'))
app.post('/merchant/:id/order',          (req, res) => invoke(req, res, 'POST /merchant/:id/order'))
app.get('/admin/merchants',              (req, res) => invoke(req, res, 'GET /admin/merchants'))
app.get('/admin/merchants/:id',          (req, res) => invoke(req, res, 'GET /admin/merchants/:id'))
app.post('/admin/merchants/:id/suspend', (req, res) => invoke(req, res, 'POST /admin/merchants/:id/suspend'))
app.get('/reports/orders/summary',       (req, res) => invoke(req, res, 'GET /reports/orders/summary'))
app.get('/reports/products/top',         (req, res) => invoke(req, res, 'GET /reports/products/top'))

async function invoke(req: Request, res: Response, routeKey: string): Promise<void> {
  const event: APIGatewayProxyEvent = {
    httpMethod: req.method,
    path: req.path,
    pathParameters: req.params as Record<string, string>,
    queryStringParameters: Object.keys(req.query).length
      ? (req.query as Record<string, string>)
      : null,
    headers: req.headers as Record<string, string>,
    body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : null,
    isBase64Encoded: false,
    requestContext: { resourcePath: req.route?.path ?? req.path } as APIGatewayProxyEvent['requestContext'],
  } as APIGatewayProxyEvent

  try {
    const lambdaResult = DOCKER
      ? await invokeViaRie(event, LAMBDA_PORTS[routeKey])
      : await invokeInProcess(event, LAMBDA_HANDLERS[routeKey])

    const status = lambdaResult.statusCode ?? 200
    for (const [key, value] of Object.entries(lambdaResult.headers ?? {})) {
      res.setHeader(key, String(value))
    }

    const parsed: unknown = (() => {
      try { return JSON.parse(lambdaResult.body ?? '{}') }
      catch { return lambdaResult.body }
    })()

    res.status(status).json(parsed)
  } catch (err) {
    res.status(502).json({ error: 'Lambda invocation failed', detail: String(err) })
  }
}

async function invokeViaRie(event: APIGatewayProxyEvent, port: number): Promise<APIGatewayProxyResult> {
  const rieResponse = await fetch(
    `${RIE_BASE}:${port}/2015-03-31/functions/function/invocations`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(5000),
    },
  )
  if (!rieResponse.ok) {
    throw new Error(`RIE invocation failed with status ${rieResponse.status}`)
  }
  return (await rieResponse.json()) as APIGatewayProxyResult
}

async function invokeInProcess(
  event: APIGatewayProxyEvent,
  handler: APIGatewayProxyHandler,
): Promise<APIGatewayProxyResult> {
  const result = await handler(event, {} as Context, () => {})
  if (!result) throw new Error('Handler returned no result')
  return result
}

app.listen(PORT, () => {
  console.log(`Gateway listening on http://localhost:${PORT} (mode: ${DOCKER ? 'docker/RIE' : 'in-process'})`)
})
