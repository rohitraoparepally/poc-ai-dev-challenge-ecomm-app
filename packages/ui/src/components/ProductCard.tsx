interface Product {
  productId: string
  name: string
  description: string
  price: number
  stock: number
}

interface Props {
  product: Product
  onOrder: (product: Product) => void
  readOnly?: boolean
}

export default function ProductCard({ product, onOrder, readOnly = false }: Props) {
  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 p-4 flex flex-col gap-2">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-gray-800 dark:text-zinc-100 text-sm">{product.name}</h3>
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            product.stock > 10
              ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400'
              : product.stock > 0
                ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400'
                : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
          }`}
        >
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </span>
      </div>
      <p className="text-xs text-gray-500 dark:text-zinc-400 flex-1">{product.description}</p>
      <div className="flex justify-between items-center mt-1">
        <span className="text-indigo-600 dark:text-indigo-400 font-bold">${product.price.toFixed(2)}</span>
        {!readOnly && (
          <button
            disabled={product.stock === 0}
            onClick={() => onOrder(product)}
            className="text-xs bg-indigo-600 dark:bg-indigo-800 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed transition-colors"
          >
            Order
          </button>
        )}
      </div>
    </div>
  )
}

export type { Product }
