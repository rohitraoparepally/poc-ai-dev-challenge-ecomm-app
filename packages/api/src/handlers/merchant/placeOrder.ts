import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { checkRateLimit, RATE_LIMIT_COSTS } from '../../middleware/rateLimiter'
import { placeOrder } from '../../services/orderService'
import { created, unauthorized, badRequest, notFound, internalError, tooManyRequests } from '../../util/response'
import { PlaceOrderBody } from '../../types/domain'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)

  const merchantId = event.pathParameters?.id ?? ''

  if (!isAdmin(authResult.payload)) {
    const rateLimit = await checkRateLimit(merchantId, RATE_LIMIT_COSTS.placeOrder)
    if (!rateLimit.allowed) {
      return tooManyRequests('Rate limit exceeded', {
        creditsRemaining: rateLimit.remaining,
        resetAt: rateLimit.resetAt,
      })
    }
  }

  let body: PlaceOrderBody
  try {
    body = JSON.parse(event.body ?? '{}') as PlaceOrderBody
  } catch {
    return badRequest('Invalid JSON body')
  }

  if (!body.customer?.name || !body.customer?.email || !body.customer?.address) {
    return badRequest('customer with name, email, and address is required')
  }

  if (!Array.isArray(body.lineItems) || body.lineItems.length === 0) {
    return badRequest('lineItems array with at least one item is required')
  }

  const result = await placeOrder(merchantId, body)

  if (!result.success) {
    if (result.statusCode === 404) return notFound(result.message)
    if (result.statusCode === 400) return badRequest(result.message)
    return internalError('Unexpected error')
  }

  return created({ order: result.order })
}
