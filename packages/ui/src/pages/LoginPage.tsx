import { useState } from 'react'
import { TOKENS } from '../tokens'
import { useAuth } from '../auth/useAuth'
import { useTheme } from '../theme/useTheme'

export default function LoginPage() {
  const { signIn } = useAuth()
  const { dark, toggle } = useTheme()
  const [selected, setSelected] = useState(TOKENS[0].token)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 flex items-center justify-center">
      <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-md p-8 w-full max-w-md">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-zinc-100">ecomm-app</h1>
          <button
            onClick={toggle}
            className="text-lg text-gray-400 dark:text-zinc-400 hover:text-gray-600 dark:hover:text-zinc-200"
            title="Toggle theme"
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6">Select an identity to continue</p>

        <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">Account</label>
        <select
          className="w-full border border-gray-300 dark:border-zinc-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-zinc-100 bg-white dark:bg-zinc-700 mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {TOKENS.map((t) => (
            <option key={t.merchantId} value={t.token}>
              {t.label}
            </option>
          ))}
        </select>

        <button
          className="w-full bg-indigo-600 dark:bg-indigo-800 text-white rounded-lg py-2 text-sm font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-700 transition-colors"
          onClick={() => signIn(selected)}
        >
          Sign in
        </button>

        <p className="text-xs text-gray-400 dark:text-zinc-500 mt-4 text-center">
          Run <code className="bg-gray-100 dark:bg-zinc-700 px-1 rounded">pnpm generate-token</code> to regenerate tokens
        </p>
      </div>
    </div>
  )
}
