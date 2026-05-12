import { QueryCommand, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, TABLE_NAME } from './dynamoClient'
import { Product } from '../types/domain'

export async function listProducts(merchantId: string): Promise<Product[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
      ExpressionAttributeValues: {
        ':pk': `MERCHANT#${merchantId}`,
        ':skPrefix': 'PRODUCT#',
      },
    }),
  )
  return (result.Items ?? []).map(fromDynamo)
}

export async function searchProducts(merchantId: string, query: string): Promise<Product[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
      FilterExpression: 'contains(#name, :q)',
      ExpressionAttributeNames: { '#name': 'name' },
      ExpressionAttributeValues: {
        ':pk': `MERCHANT#${merchantId}`,
        ':skPrefix': 'PRODUCT#',
        ':q': query,
      },
    }),
  )
  return (result.Items ?? []).map(fromDynamo)
}

export async function getProduct(merchantId: string, productId: string): Promise<Product | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: `MERCHANT#${merchantId}`, SK: `PRODUCT#${productId}` },
    }),
  )
  if (!result.Item) return null
  return fromDynamo(result.Item)
}

export async function putProduct(product: Product): Promise<void> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `MERCHANT#${product.merchantId}`,
        SK: `PRODUCT#${product.productId}`,
        type: 'product',
        ...product,
      },
    }),
  )
}

function fromDynamo(item: Record<string, unknown>): Product {
  return {
    productId: item['productId'] as string,
    merchantId: item['merchantId'] as string,
    name: item['name'] as string,
    description: item['description'] as string,
    price: item['price'] as number,
    stock: item['stock'] as number,
    createdAt: item['createdAt'] as string,
  }
}
