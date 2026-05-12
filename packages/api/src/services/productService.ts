import { listProducts, searchProducts } from '../repositories/productRepository'
import { Product } from '../types/domain'

export async function fetchProducts(merchantId: string): Promise<Product[]> {
  return listProducts(merchantId)
}

export async function searchMerchantProducts(
  merchantId: string,
  query: string,
): Promise<Product[]> {
  if (!query.trim()) return []
  return searchProducts(merchantId, query.trim())
}
