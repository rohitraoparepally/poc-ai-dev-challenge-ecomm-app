import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { fetchOrderSummary } from '../../services/orderService'
import { ok, unauthorized, forbidden } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)
  if (!isAdmin(authResult.payload)) return forbidden('Admin access required')

  const summary = await fetchOrderSummary()
  return ok({ summary })
}
