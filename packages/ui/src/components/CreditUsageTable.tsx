import { useEffect, useState } from 'react'
import { apiGet } from '../api/client'

interface MerchantUsage {
  merchantId: string
  name: string
  status: 'active' | 'suspended'
  creditsRemaining: number
  creditsUsed: number
  maxCredits: number
  resetAt: number | null
}

function resetsIn(resetAt: number | null): string {
  if (resetAt === null) return '—'
  const seconds = Math.max(0, Math.round((resetAt - Date.now()) / 1000))
  return `${seconds}s`
}

export default function CreditUsageTable() {
  const [merchants, setMerchants] = useState<MerchantUsage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    load()
    const poll = setInterval(load, 5000)
    const tick = setInterval(() => setTick((t) => t + 1), 1000)
    return () => {
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [])

  async function load() {
    try {
      const data = await apiGet<{ merchants: MerchantUsage[] }>('/admin/merchants/usage')
      setMerchants(data.merchants)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load credit usage')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center text-gray-400 dark:text-zinc-500 py-12">Loading…</div>
  if (error) return <div className="text-center text-red-500 dark:text-red-400 py-12">{error}</div>

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 overflow-hidden" data-testid="credit-usage-table">
      <table className="w-full text-left">
        <thead className="bg-gray-50 dark:bg-zinc-700/50 text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3">Merchant</th>
            <th className="px-4 py-3">Credits Used</th>
            <th className="px-4 py-3">Remaining</th>
            <th className="px-4 py-3">Resets In</th>
          </tr>
        </thead>
        <tbody>
          {merchants.map((m) => {
            const pct = Math.min(100, Math.round((m.creditsUsed / m.maxCredits) * 100))
            return (
              <tr key={m.merchantId} className="border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700/40">
                <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-zinc-100">{m.name}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 rounded-full bg-gray-200 dark:bg-zinc-600 overflow-hidden">
                      <div
                        className={`h-full ${pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-zinc-400">{m.creditsUsed}/{m.maxCredits}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-zinc-300">{m.creditsRemaining}</td>
                <td className="px-4 py-3 text-xs text-gray-400 dark:text-zinc-500">{resetsIn(m.resetAt)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
