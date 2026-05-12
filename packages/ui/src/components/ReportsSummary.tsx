import { useEffect, useState } from 'react'
import { apiGet } from '../api/client'

interface OrderSummary {
  totalOrders: number
  totalRevenue: number
  byMerchant: Record<string, number>
}

interface TopProduct {
  productId: string
  productName: string
  totalOrders: number
}

export default function ReportsSummary() {
  const [summary, setSummary] = useState<OrderSummary | null>(null)
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      apiGet<{ summary: OrderSummary }>('/reports/orders/summary'),
      apiGet<{ products: TopProduct[] }>('/reports/products/top?limit=5'),
    ]).then(([s, t]) => {
      setSummary(s.summary)
      setTopProducts(t.products)
    }).catch((err) => {
      setError(err instanceof Error ? err.message : 'Failed to load reports')
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center text-gray-400 dark:text-zinc-500 py-12">Loading…</div>
  if (error) return <div className="text-center text-red-500 dark:text-red-400 py-12">{error}</div>

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 p-5" data-testid="order-summary">
        <h3 className="font-semibold text-gray-800 dark:text-zinc-100 mb-4">Order Summary</h3>
        <div className="flex gap-6 mb-5">
          <div>
            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{summary?.totalOrders ?? 0}</p>
            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">Total Orders</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">${summary?.totalRevenue.toFixed(2) ?? '0.00'}</p>
            <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">Total Revenue</p>
          </div>
        </div>
        <h4 className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wide mb-2">By Merchant</h4>
        <div className="space-y-1">
          {Object.entries(summary?.byMerchant ?? {})
            .sort(([, a], [, b]) => b - a)
            .slice(0, 8)
            .map(([id, count]) => (
              <div key={id} className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-zinc-400">{id}</span>
                <span className="font-medium text-gray-800 dark:text-zinc-200">{count}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 p-5" data-testid="top-products">
        <h3 className="font-semibold text-gray-800 dark:text-zinc-100 mb-4">Top Products</h3>
        {topProducts.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-zinc-500">No data yet</p>
        ) : (
          <ol className="space-y-2">
            {topProducts.map((p, i) => (
              <li key={p.productId} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-gray-700 dark:text-zinc-300">{p.productName}</span>
                <span className="text-xs font-medium text-gray-500 dark:text-zinc-400">{p.totalOrders} orders</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
