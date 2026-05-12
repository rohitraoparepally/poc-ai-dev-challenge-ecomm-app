import { GetCommand, PutCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, TABLE_NAME } from './dynamoClient'
import { Merchant } from '../types/domain'

export async function getMerchant(merchantId: string): Promise<Merchant | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: `MERCHANT#${merchantId}`, SK: 'METADATA' },
    }),
  )
  if (!result.Item) return null
  return fromDynamo(result.Item)
}

export async function listAllMerchants(): Promise<Merchant[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'byType',
      KeyConditionExpression: '#type = :type',
      ExpressionAttributeNames: { '#type': 'type' },
      ExpressionAttributeValues: { ':type': 'merchant' },
    }),
  )
  return (result.Items ?? []).map(fromDynamo)
}

export async function putMerchant(merchant: Merchant): Promise<void> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `MERCHANT#${merchant.merchantId}`,
        SK: 'METADATA',
        type: 'merchant',
        ...merchant,
      },
    }),
  )
}

export async function updateMerchantStatus(
  merchantId: string,
  status: 'active' | 'suspended',
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: `MERCHANT#${merchantId}`, SK: 'METADATA' },
      UpdateExpression: 'SET #status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': status },
    }),
  )
}

function fromDynamo(item: Record<string, unknown>): Merchant {
  return {
    merchantId: item['merchantId'] as string,
    name: item['name'] as string,
    email: item['email'] as string,
    status: item['status'] as 'active' | 'suspended',
    createdAt: item['createdAt'] as string,
  }
}
