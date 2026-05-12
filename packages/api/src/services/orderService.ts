import { randomUUID } from 'crypto'
import { createOrder, listOrders, listAllOrders } from '../repositories/orderRepository'
import { getProduct } from '../repositories/productRepository'
import { getMerchant } from '../repositories/merchantRepository'
import { Order, PlaceOrderBody, OrderLineItem } from '../types/domain'

const TAX_RATE = 0.1

export type PlaceOrderResult =
  | { success: true; order: Order }
  | { success: false; statusCode: 400 | 404; message: string }

export async function placeOrder(
  merchantId: string,
  body: PlaceOrderBody,
): Promise<PlaceOrderResult> {
  const merchant = await getMerchant(merchantId)
  if (!merchant) {
    return { success: false, statusCode: 404, message: 'Merchant not found' }
  }
  if (merchant.status === 'suspended') {
    return { success: false, statusCode: 400, message: 'Merchant account is suspended' }
  }

  if (!body.lineItems || body.lineItems.length === 0) {
    return { success: false, statusCode: 400, message: 'At least one line item is required' }
  }

  const enrichedLineItems: OrderLineItem[] = []

  for (const item of body.lineItems) {
    if (!item.productId || item.quantity < 1) {
      return { success: false, statusCode: 400, message: 'Each line item requires a productId and positive quantity' }
    }

    const product = await getProduct(merchantId, item.productId)
    if (!product) {
      return { success: false, statusCode: 404, message: `Product not found: ${item.productId}` }
    }
    if (product.stock < item.quantity) {
      return {
        success: false,
        statusCode: 400,
        message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
      }
    }

    enrichedLineItems.push({
      productId: product.productId,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: product.price,
      lineTotal: Math.round(product.price * item.quantity * 100) / 100,
    })
  }

  const subtotal = Math.round(enrichedLineItems.reduce((sum, li) => sum + li.lineTotal, 0) * 100) / 100
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100
  const totalPrice = Math.round((subtotal + tax) * 100) / 100

  const order: Order = {
    orderId: randomUUID(),
    merchantId,
    customer: body.customer,
    lineItems: enrichedLineItems,
    subtotal,
    tax,
    totalPrice,
    createdAt: new Date().toISOString(),
  }

  await createOrder(order)
  return { success: true, order }
}

export async function fetchOrders(merchantId: string): Promise<Order[]> {
  return listOrders(merchantId)
}

export async function fetchOrderSummary(): Promise<{
  totalOrders: number
  totalRevenue: number
  byMerchant: Record<string, number>
}> {
  const orders = await listAllOrders()
  const byMerchant: Record<string, number> = {}
  let totalRevenue = 0

  for (const order of orders) {
    byMerchant[order.merchantId] = (byMerchant[order.merchantId] ?? 0) + 1
    totalRevenue += order.totalPrice
  }

  return {
    totalOrders: orders.length,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    byMerchant,
  }
}

export async function fetchTopProducts(
  limit = 5,
): Promise<Array<{ productId: string; productName: string; totalOrders: number }>> {
  const orders = await listAllOrders()
  const counts: Record<string, { productName: string; totalOrders: number }> = {}

  for (const order of orders) {
    for (const item of order.lineItems) {
      if (!counts[item.productId]) {
        counts[item.productId] = { productName: item.productName, totalOrders: 0 }
      }
      counts[item.productId].totalOrders += 1
    }
  }

  return Object.entries(counts)
    .map(([productId, data]) => ({ productId, ...data }))
    .sort((a, b) => b.totalOrders - a.totalOrders)
    .slice(0, limit)
}
