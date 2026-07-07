import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { checkRateLimit, RATE_LIMIT_COSTS } from '../../middleware/rateLimiter'
import { searchMerchantProducts } from '../../services/productService'
import { ok, unauthorized, badRequest, tooManyRequests } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)

  const merchantId = event.pathParameters?.id ?? ''

  const query = event.queryStringParameters?.['q']
  if (!query) return badRequest('Missing query parameter: q')

  if (!isAdmin(authResult.payload)) {
    const rateLimit = await checkRateLimit(merchantId, RATE_LIMIT_COSTS.searchProducts)
    if (!rateLimit.allowed) {
      return tooManyRequests('Rate limit exceeded', {
        creditsRemaining: rateLimit.remaining,
        resetAt: rateLimit.resetAt,
      })
    }
  }

  const products = await searchMerchantProducts(merchantId, query)
  return ok({ products })
}
