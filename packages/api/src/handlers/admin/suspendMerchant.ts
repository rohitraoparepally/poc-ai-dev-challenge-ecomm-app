import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { suspendMerchant } from '../../services/merchantService'
import { ok, unauthorized, forbidden, notFound, badRequest } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)
  if (!isAdmin(authResult.payload)) return forbidden('Admin access required')

  const merchantId = event.pathParameters?.['id']
  if (!merchantId) return notFound('Merchant not found')

  const result = await suspendMerchant(merchantId)
  if (!result.success) {
    if (result.message === 'Merchant not found') return notFound(result.message)
    return badRequest(result.message)
  }

  return ok({ message: result.message })
}
