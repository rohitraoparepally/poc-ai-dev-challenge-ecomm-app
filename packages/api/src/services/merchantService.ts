import {
  getMerchant,
  listAllMerchants,
  updateMerchantStatus,
} from '../repositories/merchantRepository'
import { Merchant } from '../types/domain'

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
