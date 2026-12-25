import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Inbox, CheckCircle, XCircle, Loader2, Calendar, MapPin,
  Users, Cpu, Leaf, Coins, HeartPulse, GraduationCap, Globe, Zap,
  FileText, Clock,
} from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Proposal {
  id: string
  event_title: string
  organizer_name: string
  event_domain: string
  event_date: string
  content: string
  status: string
  created_at: string
}

const domainCfg: Record<string, { icon: React.ElementType; accent: string; bg: string; ring: string }> = {
  Technology:  { icon: Cpu,          accent: 'text-blue-400',    bg: 'bg-blue-500/15',    ring: 'ring-blue-500/30' },
  Environment: { icon: Leaf,         accent: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/30' },
  Finance:     { icon: Coins,        accent: 'text-orange-400',  bg: 'bg-orange-500/15',  ring: 'ring-orange-500/30' },
  Healthcare:  { icon: HeartPulse,   accent: 'text-rose-400',    bg: 'bg-rose-500/15',    ring: 'ring-rose-500/30' },
  Education:   { icon: GraduationCap,accent: 'text-cyan-400',    bg: 'bg-cyan-500/15',    ring: 'ring-cyan-500/30' },
  'AI/ML':     { icon: Zap,          accent: 'text-violet-400',  bg: 'bg-violet-500/15',  ring: 'ring-violet-500/30' },
  default:     { icon: Globe,        accent: 'text-indigo-400',  bg: 'bg-indigo-500/15',  ring: 'ring-indigo-500/30' },
}
function getDC(d: string) { return domainCfg[d] ?? domainCfg.default }

const statusMeta: Record<string, { label: string; cls: string }> = {
  sent:                { label: 'New',          cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  pending_approval:    { label: 'Pending',       cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/30' },
  responded:           { label: 'Responded',     cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  rejected:            { label: 'Declined',      cls: 'bg-red-500/15 text-red-400 border border-red-500/30' },
}

export default function InboxPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Proposal | null>(null)
  const [responding, setResponding] = useState<string | null>(null)

  const fetchProposals = async () => {
    try {
      const { data } = await api.get('/sponsors/proposals')
      setProposals(data)
    } catch {
      setProposals([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProposals() }, [])

  const respond = async (proposalId: string, accept: boolean) => {
    setResponding(proposalId)
    try {
      await api.post(`/sponsors/proposals/${proposalId}/respond`, { accepted: accept })
      toast.success(accept ? '✅ Proposal accepted!' : 'Proposal declined')
      fetchProposals()
      setSelected(null)
    } catch {
      toast.error('Failed to submit response')
    } finally {
      setResponding(null)
    }
  }

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-950 text-white">

      {/* Header */}
      <div className="mb-7 animate-fade-in-down">
        <h1 className="text-2xl font-bold text-white">Sponsorship Inbox</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {loading ? '…' : `${proposals.length} proposal${proposals.length !== 1 ? 's' : ''} received`}
        </p>
      </div>

      <div className="flex gap-5 h-[calc(100vh-180px)]">

        {/* ── Proposal list ── */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 bg-slate-900 border border-white/5 rounded-2xl animate-pulse" />
            ))
          ) : proposals.length === 0 ? (
            <div className="glass border border-white/10 rounded-2xl p-16 text-center animate-fade-in-up">
              <Inbox className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-300 font-semibold text-lg">Your inbox is empty</p>
              <p className="text-slate-500 text-sm mt-1">
                When organizers send you sponsorship proposals, they'll appear here
              </p>
            </div>
          ) : (
            proposals.map((p, i) => {
              const dc = getDC(p.event_domain)
              const sm = statusMeta[p.status] ?? statusMeta.sent
              const Icon = dc.icon
              const isSelected = selected?.id === p.id
              return (
                <div
                  key={p.id}
                  onClick={() => setSelected(isSelected ? null : p)}
                  className={`glass border rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 animate-fade-in-up ${
                    isSelected
                      ? `${dc.ring} ring-2 shadow-xl`
                      : 'border-white/10 hover:border-white/20'
                  }`}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="flex items-start gap-4">
                    {/* Domain icon */}
                    <div className={`w-10 h-10 rounded-xl ${dc.bg} ring-1 ${dc.ring} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${dc.accent}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-white text-sm leading-tight truncate">
                            {p.event_title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">From {p.organizer_name}</p>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${sm.cls}`}>
                          {sm.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 mt-2 flex-wrap">
                        <span className={`flex items-center gap-1 text-xs font-medium ${dc.accent}`}>
                          <Icon className="w-3 h-3" />{p.event_domain}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="w-3 h-3 text-slate-600" />{formatDate(p.event_date)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3 text-slate-600" />Received {formatDate(p.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Proposal detail panel ── */}
        {selected && (
          <div className="w-[420px] flex-shrink-0 glass border border-white/10 rounded-2xl overflow-hidden flex flex-col animate-fade-in-up">
            {/* Panel header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-white text-sm leading-tight">{selected.event_title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`flex items-center gap-1 text-xs ${getDC(selected.event_domain).accent}`}>
                      <MapPin className="w-3 h-3" />{selected.event_domain}
                    </span>
                    <span className="text-xs text-slate-500">
                      <Users className="w-3 h-3 inline mr-1" />
                      {formatDate(selected.event_date)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="text-slate-500 hover:text-white transition-colors flex-shrink-0 mt-0.5"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Proposal body */}
            <div className="flex-1 overflow-auto p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Proposal Letter</span>
              </div>
              <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                <pre className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                  {selected.content}
                </pre>
              </div>
            </div>

            {/* Action buttons */}
            {selected.status === 'sent' ? (
              <div className="p-4 border-t border-white/10 flex gap-3">
                <button
                  onClick={() => respond(selected.id, false)}
                  disabled={!!responding}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-500/30 text-red-400 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-500/10 disabled:opacity-50 transition-all"
                >
                  <XCircle className="w-4 h-4" /> Decline
                </button>
                <button
                  onClick={() => respond(selected.id, true)}
                  disabled={!!responding}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-all shadow-md shadow-emerald-500/20"
                >
                  {responding === selected.id
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <CheckCircle className="w-4 h-4" />}
                  Accept
                </button>
              </div>
            ) : (
              <div className="p-4 border-t border-white/10">
                <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-xl ${
                  selected.status === 'responded'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  <CheckCircle className="w-4 h-4" />
                  {selected.status === 'responded'
                    ? "You've already responded to this proposal"
                    : `Status: ${selected.status}`}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
