import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { apiGet } from '../api/client'
import ProductCard, { type Product } from '../components/ProductCard'
import OrderModal from '../components/OrderModal'
import OrderRow, { type Order } from '../components/OrderRow'
import { useTheme } from '../theme/useTheme'

type Tab = 'products' | 'orders'

export default function MerchantPage() {
  const { payload, signOut } = useAuth()
  const { dark, toggle } = useTheme()
  const merchantId = payload?.merchantId ?? ''

  const [tab, setTab] = useState<Tab>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderTarget, setOrderTarget] = useState<Product | null>(null)

  useEffect(() => {
    if (!merchantId) return
    if (tab === 'products') loadProducts()
    if (tab === 'orders') loadOrders()
  }, [tab, merchantId])

  async function loadProducts(q?: string) {
    setLoading(true)
    setError(null)
    try {
      const path = q
        ? `/merchant/${merchantId}/products/search?q=${encodeURIComponent(q)}`
        : `/merchant/${merchantId}/products`
      const data = await apiGet<{ products: Product[] }>(path)
      setProducts(data.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  async function loadOrders() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiGet<{ orders: Order[] }>(`/merchant/${merchantId}/orders`)
      setOrders(data.orders)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    loadProducts(search.trim() || undefined)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <nav className="bg-white dark:bg-zinc-800 border-b border-gray-200 dark:border-zinc-700 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <span className="font-bold text-gray-800 dark:text-zinc-100">ecomm-app</span>
          {(['products', 'orders'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? 'text-indigo-500 border-b-2 border-indigo-500 pb-0.5'
                  : 'text-gray-500 dark:text-zinc-400 hover:text-gray-700 dark:hover:text-zinc-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-zinc-400">{payload?.name}</span>
          <button
            onClick={toggle}
            className="text-base text-gray-400 dark:text-zinc-400 hover:text-gray-600 dark:hover:text-zinc-200"
            title="Toggle theme"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <button onClick={signOut} className="text-xs text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300">
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {tab === 'products' && (
          <>
            <form onSubmit={handleSearch} className="flex gap-2 mb-6">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products…"
                className="flex-1 border border-gray-300 dark:border-zinc-600 rounded-lg px-4 py-2 text-sm bg-white dark:bg-zinc-800 text-gray-800 dark:text-zinc-100 placeholder-gray-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="submit" className="bg-indigo-600 dark:bg-indigo-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 dark:hover:bg-indigo-700">
                Search
              </button>
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(''); loadProducts() }}
                  className="border border-gray-300 dark:border-zinc-600 text-gray-600 dark:text-zinc-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-zinc-700"
                >
                  Clear
                </button>
              )}
            </form>

            {loading ? (
              <div className="text-center text-gray-400 dark:text-zinc-500 py-12">Loading…</div>
            ) : error ? (
              <div className="text-center text-red-500 dark:text-red-400 py-12">{error}</div>
            ) : products.length === 0 ? (
              <div className="text-center text-gray-400 dark:text-zinc-500 py-12">No products found</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="products-grid">
                {products.map((p) => (
                  <ProductCard key={p.productId} product={p} onOrder={setOrderTarget} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'orders' && (
          <>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-zinc-100 mb-4">Order History</h2>
            {loading ? (
              <div className="text-center text-gray-400 dark:text-zinc-500 py-12">Loading…</div>
            ) : error ? (
              <div className="text-center text-red-500 dark:text-red-400 py-12">{error}</div>
            ) : orders.length === 0 ? (
              <div className="text-center text-gray-400 dark:text-zinc-500 py-12">No orders yet</div>
            ) : (
              <div className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 overflow-hidden" data-testid="orders-table">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 dark:bg-zinc-700/50 text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wide">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Items</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => <OrderRow key={o.orderId} order={o} />)}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {orderTarget && (
        <OrderModal
          product={orderTarget}
          merchantId={merchantId}
          onClose={() => { setOrderTarget(null); if (tab === 'orders') loadOrders() }}
        />
      )}
    </div>
  )
}
