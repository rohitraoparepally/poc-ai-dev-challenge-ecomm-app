import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../api/client'

interface Merchant {
  merchantId: string
  name: string
  email: string
  status: 'active' | 'suspended'
  createdAt: string
}

interface Props {
  merchants: Merchant[]
  onRefresh: () => void
}

export default function MerchantTable({ merchants, onRefresh }: Props) {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Merchant | null>(null)
  const [detail, setDetail] = useState<Merchant | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [suspending, setSuspending] = useState<string | null>(null)
  const [suspendError, setSuspendError] = useState<string | null>(null)

  async function viewMerchant(m: Merchant) {
    setSelected(m)
    setDetail(null)
    setDetailError(null)
    try {
      const data = await apiGet<{ merchant: Merchant }>(`/admin/merchants/${m.merchantId}`)
      setDetail(data.merchant)
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Failed to load merchant')
    }
  }

  async function suspendMerchant(merchantId: string) {
    setSuspending(merchantId)
    setSuspendError(null)
    try {
      await apiPost(`/admin/merchants/${merchantId}/suspend`, {})
      onRefresh()
      if (detail?.merchantId === merchantId) setDetail({ ...detail, status: 'suspended' })
    } catch (err) {
      setSuspendError(err instanceof Error ? err.message : 'Failed to suspend merchant')
    } finally {
      setSuspending(null)
    }
  }

  return (
    <div className="flex gap-4">
      <div className="flex-1 bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 overflow-hidden" data-testid="merchants-table">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-zinc-700/50 text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3">Merchant</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {merchants.map((m) => (
              <tr
                key={m.merchantId}
                className={`border-b border-gray-100 dark:border-zinc-700 ${m.status === 'suspended' ? 'opacity-50' : ''} hover:bg-gray-50 dark:hover:bg-zinc-700/40`}
              >
                <td className="px-4 py-3 text-sm font-medium">
                  <button
                    onClick={() => navigate(`/admin/merchants/${m.merchantId}`)}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline text-left"
                  >
                    {m.name}
                  </button>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-zinc-400">{m.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    m.status === 'active'
                      ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400'
                      : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
                  }`}>
                    {m.status}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button
                    onClick={() => viewMerchant(m)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View
                  </button>
                  {m.status === 'active' && (
                    <button
                      onClick={() => suspendMerchant(m.merchantId)}
                      disabled={suspending === m.merchantId}
                      className="text-xs text-red-500 dark:text-red-400 hover:underline disabled:opacity-50"
                    >
                      {suspending === m.merchantId ? 'Suspending…' : 'Suspend'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="w-72 bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 p-4 self-start">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-800 dark:text-zinc-100 text-sm">{detail?.name ?? selected.name}</h3>
            <button
              onClick={() => { setSelected(null); setDetail(null) }}
              className="text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300"
            >
              ✕
            </button>
          </div>
          {detailError ? (
            <div className="text-xs text-red-500 dark:text-red-400">{detailError}</div>
          ) : detail ? (
            <div className="text-xs text-gray-600 dark:text-zinc-400 space-y-2">
              <div><span className="font-medium text-gray-700 dark:text-zinc-300">ID:</span> {detail.merchantId}</div>
              <div><span className="font-medium text-gray-700 dark:text-zinc-300">Email:</span> {detail.email}</div>
              <div><span className="font-medium text-gray-700 dark:text-zinc-300">Status:</span>{' '}
                <span className={detail.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}>
                  {detail.status}
                </span>
              </div>
              <div><span className="font-medium text-gray-700 dark:text-zinc-300">Created:</span> {new Date(detail.createdAt).toLocaleDateString()}</div>
              {suspendError && <div className="text-red-500 dark:text-red-400 mt-1">{suspendError}</div>}
            </div>
          ) : (
            <div className="text-xs text-gray-400 dark:text-zinc-500">Loading…</div>
          )}
        </div>
      )}
    </div>
  )
}
