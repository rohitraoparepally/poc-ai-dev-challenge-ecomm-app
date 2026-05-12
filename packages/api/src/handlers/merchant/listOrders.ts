import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt } from '../../middleware/auth'
import { fetchOrders } from '../../services/orderService'
import { ok, unauthorized } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)

  const merchantId = event.pathParameters?.id ?? ''
  const orders = await fetchOrders(merchantId)
  return ok({ orders })
}
