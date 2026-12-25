import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Inbox, CheckCircle, TrendingUp, ArrowRight, Building2,
  Calendar, MapPin, Users, Coins, Cpu, Leaf, HeartPulse,
  GraduationCap, Globe, Zap, ChevronRight, Sparkles,
} from 'lucide-react'
import api from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { formatDate } from '@/lib/utils'

interface Stats {
  proposals_received: number
  proposals_accepted: number
  active_deals: number
}

interface SponsorableEvent {
  id: string
  title: string
  description: string
  domain: string
  audience_size: number
  budget_range: string
  date: string
  location: string
  status: string
  match_count: number
  organizer_name: string
}

interface RecentProposal {
  id: string
  event_title: string
  event_domain: string
  event_date: string
  status: string
  created_at: string
}

// ── Domain config ─────────────────────────────────────────────────────────────
const domainCfg: Record<string, { icon: React.ElementType; gradient: string; accent: string; ring: string }> = {
  Technology:  { icon: Cpu,          gradient: 'from-blue-600/35 to-cyan-600/20',     accent: 'text-blue-400',    ring: 'ring-blue-500/30' },
  Environment: { icon: Leaf,         gradient: 'from-emerald-600/35 to-green-600/20', accent: 'text-emerald-400', ring: 'ring-emerald-500/30' },
  Finance:     { icon: Coins,        gradient: 'from-orange-600/35 to-amber-600/20',  accent: 'text-orange-400',  ring: 'ring-orange-500/30' },
  Healthcare:  { icon: HeartPulse,   gradient: 'from-rose-600/35 to-pink-600/20',     accent: 'text-rose-400',    ring: 'ring-rose-500/30' },
  Education:   { icon: GraduationCap,gradient: 'from-cyan-600/35 to-sky-600/20',      accent: 'text-cyan-400',    ring: 'ring-cyan-500/30' },
  'AI/ML':     { icon: Zap,          gradient: 'from-violet-600/35 to-purple-600/20', accent: 'text-violet-400',  ring: 'ring-violet-500/30' },
  default:     { icon: Globe,        gradient: 'from-indigo-600/35 to-blue-600/20',   accent: 'text-indigo-400',  ring: 'ring-indigo-500/30' },
}
function getDC(domain: string) { return domainCfg[domain] ?? domainCfg.default }

const statusMeta: Record<string, { label: string; cls: string }> = {
  active:  { label: 'Seeking Sponsors', cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  matched: { label: 'Matching',         cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
}

const proposalStatusMeta: Record<string, { label: string; cls: string }> = {
  sent:      { label: 'Awaiting reply',  cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  responded: { label: 'Responded',       cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  rejected:  { label: 'Declined',        cls: 'bg-red-500/15 text-red-400 border border-red-500/30' },
}

export default function SponsorDashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<Stats | null>(null)
  const [events, setEvents] = useState<SponsorableEvent[]>([])
  const [proposals, setProposals] = useState<RecentProposal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/sponsor/summary'),
      api.get('/sponsors/events'),
      api.get('/sponsors/proposals'),
    ])
      .then(([statsRes, eventsRes, proposalsRes]) => {
        setStats(statsRes.data)
        setEvents(eventsRes.data)
        setProposals(proposalsRes.data.slice(0, 5))
      })
      .catch(() => {
        setStats({ proposals_received: 0, proposals_accepted: 0, active_deals: 0 })
      })
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { label: 'Proposals Received', value: stats?.proposals_received ?? 0, icon: Inbox,        color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
    { label: 'Proposals Accepted', value: stats?.proposals_accepted ?? 0, icon: CheckCircle,  color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: 'Active Deals',       value: stats?.active_deals       ?? 0, icon: TrendingUp,   color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
  ]

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-950 text-white">

      {/* ── Header ── */}
      <div className="mb-8 flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Your sponsorship activity at a glance</p>
        </div>
        <Link
          to="/sponsor/inbox"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
        >
          <Inbox className="w-4 h-4" />
          View Inbox
        </Link>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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

      {/* ── Two-column layout: Leads + Events ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* ── Recent Leads / Proposals ── */}
        <div className="xl:col-span-2 glass border border-white/10 rounded-2xl animate-fade-in-up delay-200">
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h2 className="text-sm font-semibold text-white">Recent Leads</h2>
            </div>
            <Link to="/sponsor/inbox" className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-slate-800 rounded-xl animate-pulse" />)}
            </div>
          ) : proposals.length === 0 ? (
            <div className="p-10 text-center">
              <Inbox className="w-9 h-9 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-medium">No proposals yet</p>
              <p className="text-slate-600 text-xs mt-1">Organizers will send you sponsorship requests here</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {proposals.map((p) => {
                const dc = getDC(p.event_domain)
                const sm = proposalStatusMeta[p.status] ?? proposalStatusMeta.sent
                return (
                  <Link
                    key={p.id}
                    to="/sponsor/inbox"
                    className="flex items-start gap-3 p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-lg ${dc.gradient.includes('blue') ? 'bg-blue-500/15' : dc.gradient.includes('emerald') ? 'bg-emerald-500/15' : dc.gradient.includes('orange') ? 'bg-orange-500/15' : 'bg-slate-800'} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <dc.icon className={`w-4 h-4 ${dc.accent}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{p.event_title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-slate-500">{p.event_domain}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-xs text-slate-500">{formatDate(p.event_date)}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${sm.cls}`}>
                      {sm.label}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* ── Events Needing Sponsors ── */}
        <div className="xl:col-span-3 animate-fade-in-up delay-300">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Events Seeking Sponsors
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                {loading ? '…' : `${events.length} active opportunities`}
              </p>
            </div>
            <Link
              to="/sponsor/inbox"
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
            >
              See proposals <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-slate-900 border border-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="glass border border-white/10 rounded-2xl p-10 text-center">
              <Calendar className="w-9 h-9 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No active events right now</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((ev, i) => {
                const dc = getDC(ev.domain)
                const sm = statusMeta[ev.status] ?? statusMeta.active
                const Icon = dc.icon
                return (
                  <Link
                    key={ev.id}
                    to={`/sponsor/events/${ev.id}`}
                    className={`glass border ${dc.ring} rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 animate-fade-in-up block`}
                    style={{ animationDelay: `${0.3 + i * 0.05}s` }}
                  >
                    <div className="flex items-stretch">
                      {/* Accent stripe + icon */}
                      <div className={`bg-gradient-to-b ${dc.gradient} w-14 flex-shrink-0 flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${dc.accent}`} />
                      </div>
                      {/* Content */}
                      <div className="flex-1 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-white text-sm leading-tight truncate">{ev.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{ev.description.slice(0, 90)}{ev.description.length > 90 ? '…' : ''}</p>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0 ${sm.cls}`}>
                            {sm.label}
                          </span>
                        </div>
                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-3">
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <MapPin className="w-3 h-3 text-slate-600" />{ev.location}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Calendar className="w-3 h-3 text-slate-600" />{formatDate(ev.date)}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Users className="w-3 h-3 text-slate-600" />{ev.audience_size.toLocaleString()} attendees
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Coins className="w-3 h-3 text-slate-600" />{ev.budget_range}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                          <span className="text-xs text-slate-500">By <span className="text-slate-300">{ev.organizer_name}</span></span>
                          <span className={`text-xs font-semibold ${dc.accent} flex items-center gap-1`}>
                            View & Sponsor <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="mt-6 glass border border-white/10 rounded-2xl p-4 animate-fade-in-up delay-400">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/sponsor/inbox" className="flex items-center gap-3 p-3 bg-blue-500/10 ring-1 ring-blue-500/20 rounded-xl hover:ring-blue-500/40 hover:scale-[1.02] transition-all">
            <div className="w-8 h-8 bg-blue-500/15 rounded-lg flex items-center justify-center">
              <Inbox className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Sponsorship Inbox</p>
              <p className="text-xs text-slate-500">Review proposals</p>
            </div>
          </Link>
          <Link to="/sponsor/profile" className="flex items-center gap-3 p-3 bg-purple-500/10 ring-1 ring-purple-500/20 rounded-xl hover:ring-purple-500/40 hover:scale-[1.02] transition-all">
            <div className="w-8 h-8 bg-purple-500/15 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Update Profile</p>
              <p className="text-xs text-slate-500">Set preferences</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
