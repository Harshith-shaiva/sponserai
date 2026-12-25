import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus, Calendar, Search, ArrowRight, MapPin, Users,
  Cpu, Leaf, Coins, HeartPulse, Globe, GraduationCap,
  Rocket, Zap, Filter,
} from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Event {
  id: string
  title: string
  description: string
  domain: string
  date: string
  location: string
  audience_size: number
  budget_range: string
  status: string
  match_count: number
}

// ── Domain → visual config ────────────────────────────────────────────────────
const domainConfig: Record<string, { icon: React.ElementType; gradient: string; accent: string; ring: string; tag: string }> = {
  Technology:    { icon: Cpu,          gradient: 'from-blue-600/35 to-cyan-600/20',    accent: 'text-blue-400',    ring: 'ring-blue-500/30',    tag: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  Environment:   { icon: Leaf,         gradient: 'from-emerald-600/35 to-green-600/20',accent: 'text-emerald-400', ring: 'ring-emerald-500/30', tag: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  Finance:       { icon: Coins,        gradient: 'from-orange-600/35 to-amber-600/20', accent: 'text-orange-400',  ring: 'ring-orange-500/30',  tag: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  Healthcare:    { icon: HeartPulse,   gradient: 'from-rose-600/35 to-pink-600/20',    accent: 'text-rose-400',    ring: 'ring-rose-500/30',    tag: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  Education:     { icon: GraduationCap,gradient: 'from-cyan-600/35 to-sky-600/20',     accent: 'text-cyan-400',    ring: 'ring-cyan-500/30',    tag: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  'AI/ML':       { icon: Zap,          gradient: 'from-violet-600/35 to-purple-600/20',accent: 'text-violet-400',  ring: 'ring-violet-500/30',  tag: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
  Entrepreneurship:{ icon: Rocket,     gradient: 'from-purple-600/35 to-pink-600/20',  accent: 'text-purple-400',  ring: 'ring-purple-500/30',  tag: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  default:       { icon: Globe,        gradient: 'from-indigo-600/35 to-blue-600/20',  accent: 'text-indigo-400',  ring: 'ring-indigo-500/30',  tag: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
}

function getDomainCfg(domain: string) {
  return domainConfig[domain] ?? domainConfig.default
}

const statusMeta: Record<string, { label: string; cls: string }> = {
  draft:   { label: 'Draft',   cls: 'bg-slate-700/50 text-slate-300 border border-slate-600/40' },
  active:  { label: 'Live',    cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  matched: { label: 'Matched', cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  closed:  { label: 'Closed',  cls: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
}

const ALL_FILTERS = ['All', 'active', 'matched', 'draft', 'closed']

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    api.get('/events')
      .then((r) => setEvents(r.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = events.filter((e) => {
    const matchSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.domain.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'All' || e.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-950 text-white">

      {/* ── Header ── */}
      <div className="mb-7 flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-2xl font-bold text-white">My Events</h1>
          <p className="text-slate-500 text-sm mt-0.5">{events.length} event{events.length !== 1 ? 's' : ''} in your portfolio</p>
        </div>
        <Link
          to="/organizer/events/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
        >
          <Plus className="w-4 h-4" />
          New Event
        </Link>
      </div>

      {/* ── Search + Filter bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-7 animate-fade-in-up">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, domain, or location…"
            className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <div className="flex gap-1.5 flex-wrap">
            {ALL_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all duration-150 ${
                  statusFilter === f
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {f === 'All' ? 'All' : statusMeta[f]?.label ?? f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-2xl bg-slate-900 border border-white/5 overflow-hidden animate-pulse">
              <div className="h-24 bg-slate-800" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-slate-800 rounded w-3/4" />
                <div className="h-3 bg-slate-800 rounded w-1/2" />
                <div className="h-3 bg-slate-800 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass border border-white/10 rounded-2xl p-16 text-center animate-fade-in-up">
          <Calendar className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-300 font-semibold text-lg">No events found</p>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            {search || statusFilter !== 'All' ? 'Try adjusting your search or filter.' : 'Create your first event to start finding sponsors.'}
          </p>
          {!search && statusFilter === 'All' && (
            <Link
              to="/organizer/events/new"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" />
              Create your first event
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((event, i) => {
            const cfg = getDomainCfg(event.domain)
            const status = statusMeta[event.status] ?? statusMeta.draft
            const Icon = cfg.icon
            return (
              <div
                key={event.id}
                className={`glass border ${cfg.ring} rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 animate-fade-in-up flex flex-col`}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                {/* Domain banner */}
                <div className={`bg-gradient-to-br ${cfg.gradient} border-b border-white/5 px-5 py-4 flex items-center justify-between`}>
                  <div className={`w-11 h-11 rounded-xl bg-black/30 backdrop-blur flex items-center justify-center ring-1 ${cfg.ring}`}>
                    <Icon className={`w-5 h-5 ${cfg.accent}`} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.tag}`}>
                      {event.domain}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-white text-sm leading-snug mb-3 line-clamp-2">{event.title}</h3>
                  {event.description && (
                    <p className="text-slate-500 text-xs leading-relaxed mb-4 line-clamp-2">{event.description}</p>
                  )}

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <MapPin className="w-3 h-3 flex-shrink-0 text-slate-600" />
                      <span className="truncate">{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar className="w-3 h-3 flex-shrink-0 text-slate-600" />
                      {formatDate(event.date)}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Users className="w-3 h-3 flex-shrink-0 text-slate-600" />
                      {event.audience_size.toLocaleString()} participants
                    </div>
                  </div>

                  {/* Budget pill */}
                  {event.budget_range && (
                    <div className="inline-flex items-center gap-1.5 bg-slate-800/60 border border-white/5 rounded-lg px-2.5 py-1 text-xs text-slate-400 mb-4 self-start">
                      <Coins className="w-3 h-3 text-slate-500" />
                      {event.budget_range}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-white/5">
                    {event.match_count > 0 ? (
                      <span className={`text-xs font-semibold ${cfg.accent}`}>
                        {event.match_count} sponsor match{event.match_count !== 1 ? 'es' : ''}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-600">No matches yet</span>
                    )}
                    <Link
                      to={`/organizer/events/${event.id}`}
                      className={`flex items-center gap-1 text-xs font-semibold ${cfg.accent} hover:opacity-80 transition-opacity`}
                    >
                      Manage <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
