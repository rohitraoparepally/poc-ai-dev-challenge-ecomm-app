import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { apiGet } from '../api/client'
import MerchantTable from '../components/MerchantTable'
import ReportsSummary from '../components/ReportsSummary'
import CreditUsageTable from '../components/CreditUsageTable'
import { useTheme } from '../theme/useTheme'

type Tab = 'merchants' | 'usage' | 'reports'

interface Merchant {
  merchantId: string
  name: string
  email: string
  status: 'active' | 'suspended'
  createdAt: string
}

export default function AdminPage() {
  const { signOut } = useAuth()
  const { dark, toggle } = useTheme()
  const [tab, setTab] = useState<Tab>('merchants')
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (tab === 'merchants') loadMerchants()
  }, [tab])

  async function loadMerchants() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiGet<{ merchants: Merchant[] }>('/admin/merchants')
      setMerchants(data.merchants)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load merchants')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <nav className="bg-white dark:bg-zinc-800 border-b border-gray-200 dark:border-zinc-700 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <span className="font-bold text-gray-800 dark:text-zinc-100">
            ecomm-app <span className="text-xs text-indigo-500 font-normal ml-1">admin</span>
          </span>
          {(['merchants', 'usage', 'reports'] as Tab[]).map((t) => (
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
        {tab === 'merchants' && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-zinc-100">Merchants</h2>
              <span className="text-sm text-gray-400 dark:text-zinc-500">{merchants.length} total</span>
            </div>
            {loading ? (
              <div className="text-center text-gray-400 dark:text-zinc-500 py-12">Loading…</div>
            ) : error ? (
              <div className="text-center text-red-500 dark:text-red-400 py-12">{error}</div>
            ) : (
              <MerchantTable merchants={merchants} onRefresh={loadMerchants} />
            )}
          </>
        )}

        {tab === 'usage' && (
          <>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-zinc-100 mb-4">Credit Usage</h2>
            <CreditUsageTable />
          </>
        )}

        {tab === 'reports' && (
          <>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-zinc-100 mb-4">Reports</h2>
            <ReportsSummary />
          </>
        )}
      </main>
    </div>
  )
}
