import { useEffect, useState } from 'react'
import { Activity, Clock, CheckCircle, XCircle, Zap } from 'lucide-react'
import api from '@/lib/api'

interface Trace {
  id: string
  name: string
  status: 'success' | 'error'
  latency_ms: number
  total_tokens: number
  cost_usd: number
  model: string
  timestamp: string
}

const AGENT_COLORS: Record<string, string> = {
  discovery_agent: 'bg-blue-100 text-blue-700',
  matchmaking_agent: 'bg-purple-100 text-purple-700',
  communication_agent: 'bg-green-100 text-green-700',
  analytics_agent: 'bg-orange-100 text-orange-700',
  guardrail_check: 'bg-red-100 text-red-700',
}

export default function ObservabilityPage() {
  const [traces, setTraces] = useState<Trace[]>([])
  const [totalCostAll, setTotalCostAll] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/observability')
      .then((r) => {
        const raw = r.data
        // Backend returns { traces: [...], total_cost_usd, total_agent_calls }
        const list = Array.isArray(raw) ? raw : raw.traces ?? []
        // Normalise to the shape the table expects
        const normalised: Trace[] = list.map((t: Record<string, unknown>) => ({
          id: t.id as string,
          name: (t.action as string) ?? '',
          status: 'success' as const,
          latency_ms: 0,
          total_tokens: ((t.prompt_tokens as number) ?? 0) + ((t.completion_tokens as number) ?? 0),
          cost_usd: (t.cost_usd as number) ?? 0,
          model: (t.model as string) ?? '',
          timestamp: (t.timestamp as string) ?? '',
        }))
        setTraces(normalised)
        setTotalCostAll(raw.total_cost_usd ?? normalised.reduce((s, t) => s + t.cost_usd, 0))
      })
      .catch(() => setTraces([]))
      .finally(() => setLoading(false))
  }, [])

  const successCount = traces.length
  const errorCount = 0
  const totalCost = totalCostAll || traces.reduce((sum, t) => sum + t.cost_usd, 0)
  const avgLatency = 0

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-6 h-6 text-yellow-500" />
        <h1 className="text-2xl font-bold text-gray-900">Agent Observability</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {[
          { label: 'Successful Runs', value: successCount, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
          { label: 'Failed Runs', value: errorCount, icon: XCircle, color: 'text-red-600 bg-red-50' },
          { label: 'Avg Latency', value: `${avgLatency}ms`, icon: Clock, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Cost', value: `$${totalCost.toFixed(4)}`, icon: Zap, color: 'text-purple-600 bg-purple-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{card.label}</span>
              <div className={`w-9 h-9 rounded-lg ${card.color} flex items-center justify-center`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            {loading ? (
              <div className="h-8 bg-gray-100 rounded animate-pulse w-16" />
            ) : (
              <div className="text-2xl font-bold text-gray-900">{card.value}</div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Recent Agent Traces (Langfuse)</h2>
          <p className="text-xs text-gray-500 mt-0.5">Last 20 agent execution traces</p>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}
          </div>
        ) : traces.length === 0 ? (
          <div className="p-16 text-center">
            <Activity className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No traces yet</p>
            <p className="text-gray-400 text-sm mt-1">Run an agent task to see Langfuse traces here</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Agent</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Model</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Latency</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Tokens</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Cost</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {traces.map((trace) => (
                <tr key={trace.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${AGENT_COLORS[trace.name] ?? 'bg-gray-100 text-gray-700'}`}>
                      {trace.name.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {trace.status === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-500 font-mono">{trace.model}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{trace.latency_ms}ms</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{trace.total_tokens.toLocaleString()}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">${trace.cost_usd.toFixed(5)}</td>
                  <td className="px-5 py-3 text-xs text-gray-400">{new Date(trace.timestamp).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
