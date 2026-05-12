import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { fetchTopProducts } from '../../services/orderService'
import { ok, unauthorized, forbidden } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)
  if (!isAdmin(authResult.payload)) return forbidden('Admin access required')

  const limitParam = event.queryStringParameters?.['limit']
  const limit = limitParam ? parseInt(limitParam, 10) : 5

  const products = await fetchTopProducts(isNaN(limit) ? 5 : limit)
  return ok({ products })
}
