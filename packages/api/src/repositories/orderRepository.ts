import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, TABLE_NAME } from './dynamoClient'
import { Order, Customer, OrderLineItem } from '../types/domain'

export async function createOrder(order: Order): Promise<void> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `MERCHANT#${order.merchantId}`,
        SK: `ORDER#${order.orderId}`,
        type: 'order',
        ...order,
      },
    }),
  )
}

export async function listOrders(merchantId: string): Promise<Order[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
      ExpressionAttributeValues: {
        ':pk': `MERCHANT#${merchantId}`,
        ':skPrefix': 'ORDER#',
      },
    }),
  )
  return (result.Items ?? []).map(fromDynamo)
}

export async function listAllOrders(): Promise<Order[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'byType',
      KeyConditionExpression: '#type = :type',
      ExpressionAttributeNames: { '#type': 'type' },
      ExpressionAttributeValues: { ':type': 'order' },
    }),
  )
  return (result.Items ?? []).map(fromDynamo)
}

function fromDynamo(item: Record<string, unknown>): Order {
  return {
    orderId: item['orderId'] as string,
    merchantId: item['merchantId'] as string,
    customer: item['customer'] as Customer,
    lineItems: item['lineItems'] as OrderLineItem[],
    subtotal: item['subtotal'] as number,
    tax: item['tax'] as number,
    totalPrice: item['totalPrice'] as number,
    createdAt: item['createdAt'] as string,
  }
}
