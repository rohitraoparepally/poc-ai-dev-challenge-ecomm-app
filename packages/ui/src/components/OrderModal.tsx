import { useState } from 'react'
import { apiPost } from '../api/client'
import type { Product } from './ProductCard'

interface Props {
  product: Product
  merchantId: string
  onClose: () => void
}

interface OrderResponse {
  order: {
    orderId: string
    totalPrice: number
    subtotal: number
    tax: number
  }
}

export default function OrderModal({ product, merchantId, onClose }: Props) {
  const [quantity, setQuantity] = useState(1)
  const [name, setName] = useState('Jane Doe')
  const [email, setEmail] = useState('jane@example.com')
  const [street, setStreet] = useState('123 Main St')
  const [city, setCity] = useState('Austin')
  const [state, setState] = useState('TX')
  const [zip, setZip] = useState('78701')
  const [country] = useState('US')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<OrderResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    if (quantity < 1 || quantity > product.stock) {
      setError(`Quantity must be between 1 and ${product.stock}`)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await apiPost<OrderResponse>(`/merchant/${merchantId}/order`, {
        customer: { name, email, address: { street, city, state, zip, country } },
        lineItems: [{ productId: product.productId, quantity }],
      })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full border border-gray-300 dark:border-zinc-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-zinc-700 text-gray-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-zinc-100">Order — {product.name}</h2>
            <button onClick={onClose} className="text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300 text-xl">✕</button>
          </div>

          {result ? (
            <div className="text-center py-4">
              <div className="text-green-500 text-3xl mb-2">✓</div>
              <p className="font-semibold text-gray-800 dark:text-zinc-100">Order placed!</p>
              <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                ID: <code className="bg-gray-100 dark:bg-zinc-700 px-1 rounded text-xs">{result.order.orderId}</code>
              </p>
              <p className="text-sm text-gray-500 dark:text-zinc-400">
                Subtotal: ${result.order.subtotal.toFixed(2)} · Tax: ${result.order.tax.toFixed(2)} · Total: ${result.order.totalPrice.toFixed(2)}
              </p>
              <button onClick={onClose} className="mt-4 bg-indigo-600 dark:bg-indigo-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 dark:hover:bg-indigo-700">
                Done
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="bg-gray-50 dark:bg-zinc-700/50 rounded-lg p-3 text-sm text-gray-700 dark:text-zinc-300">
                <span className="font-medium">{product.name}</span> — ${product.price.toFixed(2)} each
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-zinc-400 block mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-zinc-400 block mb-1">Est. Total</label>
                  <div className="border border-gray-200 dark:border-zinc-600 rounded-lg px-3 py-2 text-sm text-indigo-500 dark:text-indigo-400 font-bold bg-gray-50 dark:bg-zinc-700/50">
                    ${(product.price * quantity * 1.1).toFixed(2)}
                  </div>
                </div>
              </div>

              <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wide mt-1">Customer</p>
              {[
                { label: 'Full name', value: name, set: setName, placeholder: 'Jane Doe' },
                { label: 'Email', value: email, set: setEmail, placeholder: 'jane@example.com' },
                { label: 'Street', value: street, set: setStreet, placeholder: '123 Main St' },
              ].map(({ label, value, set, placeholder }) => (
                <div key={label}>
                  <label className="text-xs font-medium text-gray-600 dark:text-zinc-400 block mb-1">{label}</label>
                  <input
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    placeholder={placeholder}
                    className={inputCls}
                  />
                </div>
              ))}

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'City', value: city, set: setCity },
                  { label: 'State', value: state, set: setState },
                  { label: 'ZIP', value: zip, set: setZip },
                ].map(({ label, value, set }) => (
                  <div key={label}>
                    <label className="text-xs font-medium text-gray-600 dark:text-zinc-400 block mb-1">{label}</label>
                    <input
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>

              {error && <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg px-3 py-2">{error}</p>}

              <div className="flex gap-2 mt-2">
                <button onClick={onClose} className="flex-1 border border-gray-300 dark:border-zinc-600 text-gray-700 dark:text-zinc-300 rounded-lg py-2 text-sm hover:bg-gray-50 dark:hover:bg-zinc-700">
                  Cancel
                </button>
                <button
                  onClick={submit}
                  disabled={loading || !name || !email || !street || !city || !state || !zip}
                  className="flex-1 bg-indigo-600 dark:bg-indigo-800 text-white rounded-lg py-2 text-sm font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed"
                >
                  {loading ? 'Placing…' : 'Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
