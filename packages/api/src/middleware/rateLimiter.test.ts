import { checkRateLimit, getCurrentUsage, MAX_CREDITS_PER_WINDOW, WINDOW_MS } from './rateLimiter'
import * as rateLimitRepository from '../repositories/rateLimitRepository'

jest.mock('../repositories/rateLimitRepository')

const mockedRepo = rateLimitRepository as jest.Mocked<typeof rateLimitRepository>

describe('checkRateLimit', () => {
  beforeEach(() => {
    jest.resetAllMocks()
  })

  it('starts a fresh window when no state exists yet', async () => {
    mockedRepo.getRateLimitState.mockResolvedValue(null)

    const result = await checkRateLimit('acme', 1)

    expect(result.allowed).toBe(true)
    if (result.allowed) expect(result.remaining).toBe(MAX_CREDITS_PER_WINDOW - 1)
    expect(mockedRepo.startRateLimitWindow).toHaveBeenCalledWith(
      'acme',
      MAX_CREDITS_PER_WINDOW - 1,
      expect.any(Number),
    )
    expect(mockedRepo.consumeCredits).not.toHaveBeenCalled()
  })

  it('starts a fresh window when the previous one has expired', async () => {
    mockedRepo.getRateLimitState.mockResolvedValue({ credits: 0, windowResetAt: Date.now() - 1000 })

    const result = await checkRateLimit('acme', 10)

    expect(result.allowed).toBe(true)
    if (result.allowed) expect(result.remaining).toBe(MAX_CREDITS_PER_WINDOW - 10)
    expect(mockedRepo.startRateLimitWindow).toHaveBeenCalled()
    expect(mockedRepo.consumeCredits).not.toHaveBeenCalled()
  })

  it('consumes credits from an active window when enough remain', async () => {
    const resetAt = Date.now() + WINDOW_MS
    mockedRepo.getRateLimitState.mockResolvedValue({ credits: 20, windowResetAt: resetAt })
    mockedRepo.consumeCredits.mockResolvedValue({ success: true, remaining: 19 })

    const result = await checkRateLimit('acme', 1)

    expect(result.allowed).toBe(true)
    if (result.allowed) {
      expect(result.remaining).toBe(19)
      expect(result.resetAt).toBe(resetAt)
    }
    expect(mockedRepo.consumeCredits).toHaveBeenCalledWith('acme', 1)
  })

  it('denies the request when there are not enough credits left', async () => {
    const resetAt = Date.now() + WINDOW_MS
    mockedRepo.getRateLimitState.mockResolvedValue({ credits: 5, windowResetAt: resetAt })
    mockedRepo.consumeCredits.mockResolvedValue({ success: false })

    const result = await checkRateLimit('acme', 10)

    expect(result.allowed).toBe(false)
    expect(result.remaining).toBe(5)
    expect(result.resetAt).toBe(resetAt)
  })
})

describe('getCurrentUsage', () => {
  beforeEach(() => {
    jest.resetAllMocks()
  })

  it('reports full credits when no window has ever started', async () => {
    mockedRepo.getRateLimitState.mockResolvedValue(null)

    const usage = await getCurrentUsage('acme')

    expect(usage).toEqual({ creditsRemaining: MAX_CREDITS_PER_WINDOW, resetAt: null })
  })

  it('reports full credits once the stored window has closed, without rewriting it', async () => {
    mockedRepo.getRateLimitState.mockResolvedValue({ credits: 0, windowResetAt: Date.now() - 1000 })

    const usage = await getCurrentUsage('acme')

    expect(usage).toEqual({ creditsRemaining: MAX_CREDITS_PER_WINDOW, resetAt: null })
    expect(mockedRepo.startRateLimitWindow).not.toHaveBeenCalled()
  })

  it('reports the stored balance while a window is still active', async () => {
    const resetAt = Date.now() + WINDOW_MS
    mockedRepo.getRateLimitState.mockResolvedValue({ credits: 17, windowResetAt: resetAt })

    const usage = await getCurrentUsage('acme')

    expect(usage).toEqual({ creditsRemaining: 17, resetAt })
  })
})
