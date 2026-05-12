import { useState } from 'react'

interface OrderLineItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

interface Order {
  orderId: string
  customer: { name: string; email: string }
  lineItems: OrderLineItem[]
  subtotal: number
  tax: number
  totalPrice: number
  createdAt: string
}

export default function OrderRow({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <tr
        className="border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700/40 cursor-pointer"
        onClick={() => setExpanded((e) => !e)}
      >
        <td className="py-3 px-4 text-xs font-mono text-gray-500 dark:text-zinc-400">{order.orderId.slice(0, 8)}…</td>
        <td className="py-3 px-4 text-sm text-gray-700 dark:text-zinc-300">{order.customer.name}</td>
        <td className="py-3 px-4 text-sm text-gray-500 dark:text-zinc-400">
          {order.lineItems.map((li) => li.productName).join(', ')}
        </td>
        <td className="py-3 px-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400">${order.totalPrice.toFixed(2)}</td>
        <td className="py-3 px-4 text-xs text-gray-400 dark:text-zinc-500">
          {new Date(order.createdAt).toLocaleDateString()}
        </td>
        <td className="py-3 px-4 text-xs text-gray-400 dark:text-zinc-500">{expanded ? '▲' : '▼'}</td>
      </tr>
      {expanded && (
        <tr className="bg-gray-50 dark:bg-zinc-700/30">
          <td colSpan={6} className="px-6 py-3">
            <div className="text-xs text-gray-600 dark:text-zinc-400 space-y-1">
              <p className="font-medium text-gray-700 dark:text-zinc-300">Line items</p>
              {order.lineItems.map((li) => (
                <div key={li.productId} className="flex justify-between">
                  <span>{li.productName} × {li.quantity} @ ${li.unitPrice.toFixed(2)}</span>
                  <span className="font-medium">${li.lineTotal.toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 dark:border-zinc-600 pt-1 mt-1 flex justify-between text-gray-500 dark:text-zinc-400">
                <span>Subtotal ${order.subtotal.toFixed(2)} + Tax ${order.tax.toFixed(2)}</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">Total ${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export type { Order }
