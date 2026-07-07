import {
  getMerchant,
  listAllMerchants,
  updateMerchantStatus,
} from '../repositories/merchantRepository'
import { getCurrentUsage, MAX_CREDITS_PER_WINDOW } from '../middleware/rateLimiter'
import { Merchant } from '../types/domain'

export interface MerchantUsage {
  merchantId: string
  name: string
  status: 'active' | 'suspended'
  creditsRemaining: number
  creditsUsed: number
  maxCredits: number
  resetAt: number | null
}

export async function fetchMerchant(merchantId: string): Promise<Merchant | null> {
  return getMerchant(merchantId)
}

export async function fetchAllMerchants(): Promise<Merchant[]> {
  return listAllMerchants()
}

export async function suspendMerchant(
  merchantId: string,
): Promise<{ success: boolean; message: string }> {
  const merchant = await getMerchant(merchantId)
  if (!merchant) {
    return { success: false, message: 'Merchant not found' }
  }
  if (merchant.status === 'suspended') {
    return { success: false, message: 'Merchant is already suspended' }
  }
  await updateMerchantStatus(merchantId, 'suspended')
  return { success: true, message: 'Merchant suspended successfully' }
}

export async function fetchActiveMerchantUsage(): Promise<MerchantUsage[]> {
  const merchants = await listAllMerchants()
  const activeMerchants = merchants.filter((m) => m.status === 'active')

  return Promise.all(
    activeMerchants.map(async (merchant): Promise<MerchantUsage> => {
      const { creditsRemaining, resetAt } = await getCurrentUsage(merchant.merchantId)
      return {
        merchantId: merchant.merchantId,
        name: merchant.name,
        status: merchant.status,
        creditsRemaining,
        creditsUsed: MAX_CREDITS_PER_WINDOW - creditsRemaining,
        maxCredits: MAX_CREDITS_PER_WINDOW,
        resetAt,
      }
    }),
  )
}
