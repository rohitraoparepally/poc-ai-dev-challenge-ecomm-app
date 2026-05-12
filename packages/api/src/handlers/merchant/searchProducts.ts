import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt } from '../../middleware/auth'
import { searchMerchantProducts } from '../../services/productService'
import { ok, unauthorized, badRequest } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)

  const merchantId = event.pathParameters?.id ?? ''

  const query = event.queryStringParameters?.['q']
  if (!query) return badRequest('Missing query parameter: q')

  const products = await searchMerchantProducts(merchantId, query)
  return ok({ products })
}
