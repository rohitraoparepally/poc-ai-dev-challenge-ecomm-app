import {
  consumeCredits,
  getRateLimitState,
  startRateLimitWindow,
} from '../repositories/rateLimitRepository'

export const MAX_CREDITS_PER_WINDOW = 50
export const WINDOW_MS = 60_000

export const RATE_LIMIT_COSTS = {
  listProducts: 1,
  searchProducts: 1,
  placeOrder: 10,
} as const

export type RateLimitResult =
  | { allowed: true; remaining: number; resetAt: number }
  | { allowed: false; remaining: number; resetAt: number }

export async function checkRateLimit(merchantId: string, cost: number): Promise<RateLimitResult> {
  const now = Date.now()
  const state = await getRateLimitState(merchantId)

  if (!state || state.windowResetAt <= now) {
    const resetAt = now + WINDOW_MS
    const remaining = MAX_CREDITS_PER_WINDOW - cost
    await startRateLimitWindow(merchantId, remaining, resetAt)
    return { allowed: true, remaining, resetAt }
  }

  const result = await consumeCredits(merchantId, cost)
  if (!result.success) {
    return { allowed: false, remaining: state.credits, resetAt: state.windowResetAt }
  }
  return { allowed: true, remaining: result.remaining, resetAt: state.windowResetAt }
}

export interface CurrentUsage {
  creditsRemaining: number
  resetAt: number | null
}

// Read-only view of a merchant's current window, for reporting (e.g. the
// admin dashboard). A window that has closed but hasn't been touched by a
// new request yet still has its stale, spent-down row in the table — this
// treats that as a fresh window instead of showing last window's numbers.
export async function getCurrentUsage(merchantId: string): Promise<CurrentUsage> {
  const state = await getRateLimitState(merchantId)
  if (!state || state.windowResetAt <= Date.now()) {
    return { creditsRemaining: MAX_CREDITS_PER_WINDOW, resetAt: null }
  }
  return { creditsRemaining: state.credits, resetAt: state.windowResetAt }
}
