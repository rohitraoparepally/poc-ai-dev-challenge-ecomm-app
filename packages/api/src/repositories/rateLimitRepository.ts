import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, TABLE_NAME } from './dynamoClient'

const SK = 'RATE_LIMIT'

export interface RateLimitState {
  credits: number
  windowResetAt: number
}

function key(merchantId: string) {
  return { PK: `MERCHANT#${merchantId}`, SK }
}

export async function getRateLimitState(merchantId: string): Promise<RateLimitState | null> {
  const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key(merchantId) }))
  if (!result.Item) return null
  return {
    credits: result.Item['credits'] as number,
    windowResetAt: result.Item['windowResetAt'] as number,
  }
}

// Starts a fresh window with a plain Put — a race between two requests that
// both observe an expired window just means one overwrite wins, which is fine
// for a per-minute credit budget.
export async function startRateLimitWindow(
  merchantId: string,
  credits: number,
  windowResetAt: number,
): Promise<void> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `MERCHANT#${merchantId}`,
        SK,
        type: 'rateLimit',
        merchantId,
        credits,
        windowResetAt,
        // DynamoDB TTL attribute (epoch seconds) — garbage-collects the item
        // well after the window closes; the window boundary itself is
        // enforced by comparing windowResetAt in application code, since TTL
        // deletion timing isn't guaranteed to be prompt.
        ttl: Math.floor(windowResetAt / 1000) + 300,
      },
    }),
  )
}

export async function consumeCredits(
  merchantId: string,
  cost: number,
): Promise<{ success: true; remaining: number } | { success: false }> {
  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: key(merchantId),
        UpdateExpression: 'SET credits = credits - :cost',
        ConditionExpression: 'credits >= :cost',
        ExpressionAttributeValues: { ':cost': cost },
        ReturnValues: 'UPDATED_NEW',
      }),
    )
    return { success: true, remaining: (result.Attributes?.['credits'] as number) ?? 0 }
  } catch (err) {
    if (err instanceof Error && err.name === 'ConditionalCheckFailedException') {
      return { success: false }
    }
    throw err
  }
}
