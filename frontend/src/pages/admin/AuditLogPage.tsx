import { useEffect, useState } from 'react'
import { ScrollText, Search, Filter } from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface AuditEntry {
  id: string
  user_email: string
  action: string
  entity_type: string
  entity_id: string
  timestamp: string
  metadata: Record<string, unknown>
}

const ENTITY_TYPES = ['all', 'event', 'match', 'proposal', 'deal', 'user']
const ACTION_COLORS: Record<string, string> = {
  discovery_run: 'bg-blue-100 text-blue-700',
  matchmaking_run: 'bg-purple-100 text-purple-700',
  proposal_generated: 'bg-yellow-100 text-yellow-700',
  proposal_approved: 'bg-green-100 text-green-700',
  proposal_rejected: 'bg-red-100 text-red-700',
  proposal_sent: 'bg-blue-100 text-blue-700',
  admin_override: 'bg-orange-100 text-orange-700',
}

export default function AuditLogPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    api.get('/admin/audit-log')
      .then((r) => setEntries(r.data.logs ?? r.data))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = entries.filter((e) => {
    const matchesSearch =
      e.action.toLowerCase().includes(search.toLowerCase()) ||
      e.user_email.toLowerCase().includes(search.toLowerCase()) ||
      e.entity_type.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === 'all' || e.entity_type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <ScrollText className="w-6 h-6 text-yellow-500" />
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
      </div>

      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, user, or entity..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t} className="capitalize">{t === 'all' ? 'All Types' : t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <ScrollText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No audit entries found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Action</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">User</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Entity</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Model</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ACTION_COLORS[entry.action] ?? 'bg-gray-100 text-gray-700'}`}>
                      {entry.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">{entry.user_email}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs capitalize text-gray-500">{entry.entity_type}</span>
                    <span className="text-xs text-gray-400 ml-1">#{entry.entity_id.slice(0, 8)}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-500 font-mono">
                    {(entry.metadata?.model as string) ?? '—'}
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-500">{formatDate(entry.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
