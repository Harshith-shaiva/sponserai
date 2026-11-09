import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Calendar, BarChart3, Activity, TrendingUp, ArrowRight, Shield, Zap } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart,
} from 'recharts'
import api from '@/lib/api'

interface PlatformStats {
  total_users: number
  total_events: number
  total_matches: number
  total_proposals: number
  deals_closed: number
  match_rate: number
}

interface TokenUsage {
  date: string
  tokens: number
  cost: number
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass border border-white/10 rounded-xl px-3 py-2 text-xs">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: {typeof p.value === 'number' && p.name === 'cost' ? `$${p.value.toFixed(4)}` : p.value.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null)
  const [tokenUsage, setTokenUsage] = useState<TokenUsage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/admin/summary'),
      api.get('/analytics/admin/token-usage'),
    ])
      .then(([statsRes, tokenRes]) => {
        setStats(statsRes.data)
        setTokenUsage(tokenRes.data)
      })
      .catch(() => {
        setStats({ total_users: 0, total_events: 0, total_matches: 0, total_proposals: 0, deals_closed: 0, match_rate: 0 })
        setTokenUsage([])
      })
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { label: 'Total Users',     value: stats?.total_users     ?? 0,      icon: Users,      color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
    { label: 'Total Events',    value: stats?.total_events    ?? 0,      icon: Calendar,   color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: 'Sponsor Matches', value: stats?.total_matches   ?? 0,      icon: TrendingUp, color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
    { label: 'Proposals Sent',  value: stats?.total_proposals ?? 0,      icon: BarChart3,  color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20' },
    { label: 'Deals Closed',    value: stats?.deals_closed    ?? 0,      icon: Activity,   color: 'text-pink-400',    bg: 'bg-pink-500/10',    border: 'border-pink-500/20' },
    { label: 'Match Rate',      value: `${stats?.match_rate   ?? 0}%`,   icon: TrendingUp, color: 'text-cyan-400',    bg: 'bg-cyan-500/10',    border: 'border-cyan-500/20' },
  ]

  return (
    <div className="p-8 min-h-screen bg-slate-950 text-white">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1 text-sm">Platform-wide overview and AI agent monitoring</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/observability"
            className="flex items-center gap-2 glass border border-white/10 hover:border-white/20 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            <Activity className="w-4 h-4" /> Observability
          </Link>
          <Link
            to="/admin/audit"
            className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            <Shield className="w-4 h-4" /> Audit Log <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div
            key={card.label}
            className={`glass border ${card.border} rounded-2xl p-5 hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up`}
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{card.label}</span>
              <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </div>
            {loading ? (
              <div className="h-8 bg-slate-800 rounded-lg animate-pulse w-16" />
            ) : (
              <div className={`text-3xl font-black ${card.color}`}>{card.value}</div>
            )}
          </div>
        ))}
      </div>

      {/* Agent status bar */}
      <div className="glass border border-white/10 rounded-2xl p-5 mb-6 animate-fade-in-up delay-400">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-white">LLM Gateway Status</h2>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            LiteLLM + Groq connected
          </span>
        </div>
        <p className="text-xs text-slate-600">Routing through LiteLLM → Groq · Observability via Langfuse</p>
      </div>

      {/* Token usage charts */}
      <div className="glass border border-white/10 rounded-2xl p-6 animate-fade-in-up delay-500">
        <h2 className="text-sm font-semibold text-white mb-1">LLM Token Usage & Cost</h2>
        <p className="text-xs text-slate-500 mb-6">Daily token consumption across all 4 AI agents</p>

        {loading ? (
          <div className="h-48 bg-slate-800 rounded-xl animate-pulse" />
        ) : tokenUsage.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-slate-600 text-sm gap-2">
            <BarChart3 className="w-8 h-8 text-slate-700" />
            No token usage data yet. Run some agent tasks first.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-slate-500 mb-4 font-medium uppercase tracking-wider">Tokens (thousands)</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={tokenUsage} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59,130,246,0.05)' }} />
                  <Bar
                    dataKey="tokens"
                    name="tokens"
                    fill="url(#tokenGradient)"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={true}
                    animationDuration={1200}
                  />
                  <defs>
                    <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-4 font-medium uppercase tracking-wider">Cost (USD)</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={tokenUsage}>
                  <defs>
                    <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c5cd8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c5cd8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(124,92,216,0.3)' }} />
                  <Area
                    type="monotone"
                    dataKey="cost"
                    name="cost"
                    stroke="#7c5cd8"
                    strokeWidth={2}
                    fill="url(#costGradient)"
                    dot={{ fill: '#7c5cd8', r: 3, strokeWidth: 0 }}
                    isAnimationActive={true}
                    animationDuration={1400}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
