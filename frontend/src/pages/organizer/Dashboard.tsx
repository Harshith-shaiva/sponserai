import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar, Users, FileText, TrendingUp, Plus, ArrowRight, Search,
  MessageSquare, BarChart3, Zap, Lightbulb, Cpu, Leaf, Coins,
  HeartPulse, GraduationCap, Rocket, ChevronRight, Handshake, Building2,
} from 'lucide-react'
import api from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { formatDate } from '@/lib/utils'

interface DashboardStats {
  total_events: number
  active_matches: number
  proposals_sent: number
  deals_closed: number
}

interface RecentEvent {
  id: string
  title: string
  domain: string
  date: string
  status: string
  match_count: number
}

interface Application {
  event_id: string
  event_title: string
  match_id: string
  match_status: string
  sponsor_name: string
  sponsor_email: string
  industry: string
  tier: string | null
  applied_at: string
}

const agentPipeline = [
  { icon: Search,        name: 'Discovery',     model: 'llama3-70b',      color: 'text-blue-400',    bg: 'bg-blue-500/10',    ring: 'ring-blue-500/30' },
  { icon: Users,         name: 'Matchmaking',   model: 'mixtral-8x7b',    color: 'text-purple-400',  bg: 'bg-purple-500/10',  ring: 'ring-purple-500/30' },
  { icon: MessageSquare, name: 'Communication', model: 'llama3-70b',      color: 'text-emerald-400', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/30' },
  { icon: BarChart3,     name: 'Analytics',     model: 'gemma2-9b',       color: 'text-orange-400',  bg: 'bg-orange-500/10',  ring: 'ring-orange-500/30' },
]

// ── Event idea suggestions ────────────────────────────────────────────────────
const ideaSuggestions = [
  { icon: Cpu,          title: 'AI & Automation Hackathon',      domain: 'Technology',    budget: '$15K–$40K', color: 'text-blue-400',    bg: 'bg-blue-500/10',    ring: 'ring-blue-500/20' },
  { icon: Leaf,         title: 'GreenTech Climate Hackathon',    domain: 'Environment',   budget: '$10K–$30K', color: 'text-emerald-400', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/20' },
  { icon: Coins,        title: 'FinTech Innovation Sprint',      domain: 'Finance',       budget: '$8K–$25K',  color: 'text-orange-400',  bg: 'bg-orange-500/10',  ring: 'ring-orange-500/20' },
  { icon: HeartPulse,   title: 'HealthTech & MedAI Hackathon',  domain: 'Healthcare',    budget: '$8K–$22K',  color: 'text-rose-400',    bg: 'bg-rose-500/10',    ring: 'ring-rose-500/20' },
  { icon: GraduationCap,title: 'Open Source Contribution Sprint',domain: 'Technology',   budget: '$10K–$28K', color: 'text-cyan-400',    bg: 'bg-cyan-500/10',    ring: 'ring-cyan-500/20' },
  { icon: Rocket,       title: 'Startup Weekend & Pitchfest',   domain: 'Entrepreneurship',budget: '$5K–$18K',color: 'text-purple-400',  bg: 'bg-purple-500/10',  ring: 'ring-purple-500/20' },
]

export default function OrganizerDashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentEvents, setRecentEvents] = useState<RecentEvent[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, eventsRes, appsRes] = await Promise.all([
          api.get('/analytics/organizer/summary'),
          api.get('/events?limit=5'),
          api.get('/events/applications').catch(() => ({ data: [] })),
        ])
        setStats(statsRes.data)
        setRecentEvents(eventsRes.data)
        setApplications(appsRes.data)
      } catch {
        setStats({ total_events: 0, active_matches: 0, proposals_sent: 0, deals_closed: 0 })
        setRecentEvents([])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statCards = [
    { label: 'Total Events',    value: stats?.total_events    ?? 0, icon: Calendar,    color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
    { label: 'Active Matches',  value: stats?.active_matches  ?? 0, icon: Users,       color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
    { label: 'Proposals Sent',  value: stats?.proposals_sent  ?? 0, icon: FileText,    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: 'Deals Closed',    value: stats?.deals_closed    ?? 0, icon: TrendingUp,  color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20' },
  ]

  const statusColors: Record<string, string> = {
    draft:   'bg-slate-700/50 text-slate-300 border border-slate-600/40',
    active:  'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    matched: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    closed:  'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  }

  return (
    <div className="p-8 min-h-screen bg-slate-950 text-white">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Here's what's happening with your sponsorship pipeline</p>
        </div>
        <Link
          to="/organizer/events/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
        >
          <Plus className="w-4 h-4" />
          New Event
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div
            key={card.label}
            className={`glass border ${card.border} rounded-2xl p-5 hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up`}
            style={{ animationDelay: `${i * 0.08}s` }}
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

      {/* AI Agent Status */}
      <div className="glass border border-white/10 rounded-2xl p-5 mb-6 animate-fade-in-up delay-300">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-white">AI Agent Pipeline</h2>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            All agents ready
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {agentPipeline.map((agent, i) => (
            <div
              key={agent.name}
              className={`${agent.bg} ring-1 ${agent.ring} rounded-xl p-3 flex items-center gap-3 animate-fade-in-up`}
              style={{ animationDelay: `${0.3 + i * 0.1}s` }}
            >
              <div className={`w-8 h-8 rounded-lg bg-slate-900/60 flex items-center justify-center flex-shrink-0`}>
                <agent.icon className={`w-4 h-4 ${agent.color}`} />
              </div>
              <div className="min-w-0">
                <p className={`text-xs font-semibold ${agent.color}`}>{agent.name}</p>
                <p className="text-xs text-slate-600 truncate">{agent.model}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sponsor Applications */}
      <div className="glass border border-emerald-500/20 rounded-2xl mb-6 animate-fade-in-up delay-300">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Handshake className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Sponsor Applications</h2>
            {applications.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {applications.length}
              </span>
            )}
          </div>
        </div>
        {applications.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-500 text-sm">No sponsor applications yet</p>
            <p className="text-slate-600 text-xs mt-1">When sponsors apply to your events, they'll show up here</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {applications.map((app) => (
              <Link
                key={app.match_id ?? `${app.event_id}-${app.sponsor_email}`}
                to={`/organizer/events/${app.event_id}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-800 ring-1 ring-white/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{app.sponsor_name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      applied to <span className="text-slate-300">{app.event_title}</span>
                      {app.tier ? <> · <span className="text-amber-400">{app.tier}</span></> : null}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-slate-500 hidden sm:inline">{formatDate(app.applied_at)}</span>
                  <span className="text-xs text-blue-400 flex items-center gap-1">
                    View <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Event Ideas for You */}
      <div className="glass border border-white/10 rounded-2xl mb-6 animate-fade-in-up delay-300">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-purple-400" />
            <h2 className="text-sm font-semibold text-white">Event Ideas for You</h2>
            <span className="text-xs text-slate-500 ml-1 hidden sm:inline">— trending formats that attract strong sponsors</span>
          </div>
          <Link
            to="/organizer/events/new"
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            Create event <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          {ideaSuggestions.map((idea) => {
            const Icon = idea.icon
            return (
              <Link
                key={idea.title}
                to="/organizer/events/new"
                className={`flex items-start gap-3 p-3 rounded-xl ${idea.bg} ring-1 ${idea.ring} hover:ring-2 hover:scale-[1.02] transition-all duration-150 cursor-pointer group`}
              >
                <div className="w-8 h-8 rounded-lg bg-black/20 flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-4 h-4 ${idea.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white leading-tight">{idea.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{idea.domain}</p>
                  <p className={`text-xs font-bold ${idea.color} mt-0.5`}>{idea.budget}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent events */}
      <div className="glass border border-white/10 rounded-2xl animate-fade-in-up delay-400">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-sm font-semibold text-white">Recent Events</h2>
          <Link to="/organizer/events" className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentEvents.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No events yet</p>
            <p className="text-slate-600 text-sm mt-1">Create your first event to start finding sponsors</p>
            <Link
              to="/organizer/events/new"
              className="inline-flex items-center gap-2 mt-4 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {recentEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
                <div>
                  <p className="font-medium text-white text-sm">{event.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">{event.domain}</span>
                    <span className="text-slate-700">·</span>
                    <span className="text-xs text-slate-500">{formatDate(event.date)}</span>
                    {event.match_count > 0 && (
                      <>
                        <span className="text-slate-700">·</span>
                        <span className="text-xs text-blue-400">{event.match_count} matches</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${statusColors[event.status] ?? 'bg-slate-700/50 text-slate-300'}`}>
                    {event.status}
                  </span>
                  <Link
                    to={`/organizer/events/${event.id}`}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                  >
                    View <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
