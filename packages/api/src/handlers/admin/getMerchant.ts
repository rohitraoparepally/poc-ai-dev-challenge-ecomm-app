import { APIGatewayProxyHandler } from 'aws-lambda'
import { verifyJwt, isAdmin } from '../../middleware/auth'
import { fetchMerchant } from '../../services/merchantService'
import { ok, unauthorized, forbidden, notFound } from '../../util/response'

export const handler: APIGatewayProxyHandler = async (event) => {
  const authResult = verifyJwt(event.headers['Authorization'] ?? event.headers['authorization'])
  if (!authResult.ok) return unauthorized(authResult.error)
  if (!isAdmin(authResult.payload)) return forbidden('Admin access required')

  const merchantId = event.pathParameters?.['id']
  if (!merchantId) return notFound('Merchant not found')

  const merchant = await fetchMerchant(merchantId)
  if (!merchant) return notFound('Merchant not found')

  return ok({ merchant })
}
