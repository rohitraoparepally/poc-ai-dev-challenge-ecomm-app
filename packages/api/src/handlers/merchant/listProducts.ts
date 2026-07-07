import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { checkRateLimit, RATE_LIMIT_COSTS } from '../../middleware/rateLimiter'
import { fetchProducts } from '../../services/productService'
import { ok, unauthorized, tooManyRequests } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)

  const merchantId = event.pathParameters?.id ?? ''

  if (!isAdmin(authResult.payload)) {
    const rateLimit = await checkRateLimit(merchantId, RATE_LIMIT_COSTS.listProducts)
    if (!rateLimit.allowed) {
      return tooManyRequests('Rate limit exceeded', {
        creditsRemaining: rateLimit.remaining,
        resetAt: rateLimit.resetAt,
      })
    }
  }

  const products = await fetchProducts(merchantId)
  return ok({ products })
}
