import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'

export interface DocClient {
  send(cmd: any): Promise<any>
}

function buildDynamoClient(): DocClient {
  const raw = new DynamoDBClient({
    region: process.env.AWS_REGION ?? 'us-east-1',
    endpoint: process.env.DYNAMODB_ENDPOINT,
    credentials: process.env.DYNAMODB_ENDPOINT
      ? { accessKeyId: 'local', secretAccessKey: 'local' }
      : undefined,
  })
  return DynamoDBDocumentClient.from(raw, {
    marshallOptions: { removeUndefinedValues: true },
    unmarshallOptions: { wrapNumbers: false },
  })
}

export const docClient: DocClient = buildDynamoClient()

export const TABLE_NAME = process.env.TABLE_NAME ?? 'ecomm'
