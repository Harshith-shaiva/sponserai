import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft, Brain, Users, MessageSquare, Loader2, CheckCircle,
  AlertCircle, Building2, Globe, Star, Calendar, MapPin, Coins,
  Cpu, Leaf, HeartPulse, GraduationCap, Zap, ArrowRight, Play, Calculator, Terminal,
} from 'lucide-react'
import api from '@/lib/api'
import { formatDate, getScoreLabel } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

interface Event {
  id: string
  title: string
  domain: string
  description: string
  date: string
  location: string
  audience_size: number
  budget_range: string
  status: string
}

interface Match {
  id: string
  sponsor_id: string
  company_name: string
  industry: string
  website: string
  compatibility_score: number
  rationale: string
  status: string
  applied?: boolean
  applied_tier?: string | null
  applied_at?: string | null

}

type AgentStatus = 'idle' | 'running' | 'done' | 'error'

// ── Domain config ─────────────────────────────────────────────────────────────
const domainCfg: Record<string, { icon: React.ElementType; gradient: string; accent: string; ring: string }> = {
  Technology:  { icon: Cpu,          gradient: 'from-blue-600/40 to-cyan-600/20',     accent: 'text-blue-400',    ring: 'ring-blue-500/40' },
  Environment: { icon: Leaf,         gradient: 'from-emerald-600/40 to-green-600/20', accent: 'text-emerald-400', ring: 'ring-emerald-500/40' },
  Finance:     { icon: Coins,        gradient: 'from-orange-600/40 to-amber-600/20',  accent: 'text-orange-400',  ring: 'ring-orange-500/40' },
  Healthcare:  { icon: HeartPulse,   gradient: 'from-rose-600/40 to-pink-600/20',     accent: 'text-rose-400',    ring: 'ring-rose-500/40' },
  Education:   { icon: GraduationCap,gradient: 'from-cyan-600/40 to-sky-600/20',      accent: 'text-cyan-400',    ring: 'ring-cyan-500/40' },
  'AI/ML':     { icon: Zap,          gradient: 'from-violet-600/40 to-purple-600/20', accent: 'text-violet-400',  ring: 'ring-violet-500/40' },
  default:     { icon: Globe,        gradient: 'from-indigo-600/40 to-blue-600/20',   accent: 'text-indigo-400',  ring: 'ring-indigo-500/40' },
}
function getDC(d: string) { return domainCfg[d] ?? domainCfg.default }

function scoreColor(score: number) {
  if (score >= 85) return 'text-emerald-400 bg-emerald-500/15 ring-emerald-500/30'
  if (score >= 65) return 'text-amber-400 bg-amber-500/15 ring-amber-500/30'
  return 'text-red-400 bg-red-500/15 ring-red-500/30'
}

const statusMeta: Record<string, string> = {
  draft:   'bg-slate-700/50 text-slate-300 border border-slate-600/40',
  active:  'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  matched: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  closed:  'bg-purple-500/15 text-purple-400 border border-purple-500/30',
}

const matchStatusCls: Record<string, string> = {
  pending:  'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  approved: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  rejected: 'bg-red-500/15 text-red-400 border border-red-500/30',
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [loadingEvent, setLoadingEvent] = useState(true)
  const [discoveryStatus, setDiscoveryStatus] = useState<AgentStatus>('idle')
  const [matchingStatus, setMatchingStatus] = useState<AgentStatus>('idle')
  const [generatingProposal, setGeneratingProposal] = useState<string | null>(null)
  const [streaming, setStreaming] = useState(false)
  const [streamProgress, setStreamProgress] = useState(0)
  const [streamLogs, setStreamLogs] = useState<string[]>([])
  const { token } = useAuthStore()

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const [evRes, matchRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/events/${id}/matches`),
        ])
        setEvent(evRes.data)
        setMatches(matchRes.data)
      } catch {
        toast.error('Failed to load event')
        navigate('/organizer/events')
      } finally {
        setLoadingEvent(false)
      }
    }
    fetchEvent()
  }, [id, navigate])

  const runDiscovery = async () => {
    setDiscoveryStatus('running')
    try {
      await api.post('/agents/discovery', { event_id: id })
      toast.success('Discovery complete! Sponsors found.')
      setDiscoveryStatus('done')
    } catch {
      toast.error('Discovery failed. Check your GROQ_API_KEY.')
      setDiscoveryStatus('error')
    }
  }

  const runMatchmaking = async () => {
    setMatchingStatus('running')
    try {
      const { data } = await api.post('/agents/matchmaking', { event_id: id })
      const matchList = Array.isArray(data) ? data : data.matches ?? []
      setMatches(matchList)
      toast.success(`Matchmaking complete! ${matchList.length} sponsors ranked.`)
      setMatchingStatus('done')
    } catch {
      toast.error('Matchmaking failed. Please try again.')
      setMatchingStatus('error')
    }
  }

  const generateProposal = async (matchId: string) => {
    setGeneratingProposal(matchId)
    try {
      await api.post('/agents/communication/generate', { match_id: matchId })
      toast.success('Proposal draft generated! Check the Proposals tab.')
    } catch {
      toast.error('Failed to generate proposal.')
    } finally {
      setGeneratingProposal(null)
    }
  }

  const runLivePipeline = async () => {
    if (!id || streaming) return
    setStreaming(true)
    setStreamProgress(5)
    setStreamLogs(['Connecting to live SSE agent stream…'])
    setDiscoveryStatus('running')
    setMatchingStatus('idle')

    const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'
    try {
      const response = await fetch(`${base}/agents/pipeline/stream/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!response.ok || !response.body) {
        throw new Error(`Stream error (${response.status})`)
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const chunks = buffer.split('\n\n')
        buffer = chunks.pop() || ''

        for (const chunk of chunks) {
          const dataLine = chunk.split('\n').find((l) => l.startsWith('data:'))
          if (!dataLine) continue
          const payload = JSON.parse(dataLine.slice(5).trim())
          if (typeof payload.progress === 'number') setStreamProgress(payload.progress)
          if (payload.message) setStreamLogs((prev) => [...prev.slice(-7), payload.message])

          if (payload.stage === 'discovery_done' || payload.stage === 'discovery_fallback') {
            setDiscoveryStatus('done')
          } else if (payload.stage === 'matchmaking') {
            setMatchingStatus('running')
          } else if (payload.stage === 'matchmaking_done' || payload.stage === 'matchmaking_fallback') {
            setMatchingStatus('done')
          } else if (payload.stage === 'complete') {
            setDiscoveryStatus('done')
            setMatchingStatus('done')
            if (Array.isArray(payload.matches)) {
              setMatches(payload.matches)
            }
            toast.success(payload.message || 'Live pipeline completed!')
          }
        }
      }
    } catch {
      setDiscoveryStatus((s) => (s === 'running' ? 'error' : s))
      setMatchingStatus((s) => (s === 'running' ? 'error' : s))
      setStreamLogs((prev) => [...prev, 'Stream interrupted — please retry.'])
      toast.error('Live pipeline stream failed.')
    } finally {
      setStreaming(false)
    }
  }

  if (loadingEvent) {
    return (
      <div className="p-8 min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading event…</p>
        </div>
      </div>
    )
  }

  if (!event) return null

  const dc = getDC(event.domain)
  const DomainIcon = dc.icon

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-950 text-white">

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-white mb-6 transition-colors animate-fade-in-down"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </button>

      {/* ── Event hero ── */}
      <div className={`glass border ${dc.ring} rounded-2xl overflow-hidden mb-6 animate-fade-in-up`}>
        <div className={`bg-gradient-to-br ${dc.gradient} px-6 py-7 relative`}>
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl bg-black/30 backdrop-blur ring-1 ${dc.ring} flex items-center justify-center flex-shrink-0`}>
                <DomainIcon className={`w-6 h-6 ${dc.accent}`} />
              </div>
              <div>
                <h1 className="text-xl font-black text-white leading-tight">{event.title}</h1>
                <span className={`inline-block mt-1.5 text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${statusMeta[event.status] ?? statusMeta.draft}`}>
                  {event.status}
                </span>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
              <Link
                to={`/tools?event=${encodeURIComponent(event.title)}&audience=${event.audience_size}`}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-black/30 border border-white/15 hover:border-cyan-400/50 text-cyan-300 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" /> ROI &amp; Tiers
              </Link>
              <Link
                to="/organizer/proposals"
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-black/30 border border-white/15 hover:border-blue-400/50 text-blue-300 transition-colors"
              >
                Proposals <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Meta strip */}
        <div className="px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-white/5">
          {[
            { icon: Calendar, label: 'Date',       value: formatDate(event.date) },
            { icon: MapPin,   label: 'Location',   value: event.location },
            { icon: Users,    label: 'Audience',   value: `${event.audience_size.toLocaleString()} participants` },
            { icon: Coins,    label: 'Budget',     value: event.budget_range },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-xs font-semibold text-white">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-white/5">
          <p className="text-sm text-slate-300 leading-relaxed">{event.description}</p>
        </div>
      </div>

      {/* ── AI Agent Pipeline (Live SSE Streaming) ── */}
      <div className="glass border border-white/10 rounded-2xl p-5 mb-6 animate-fade-in-up delay-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Live AI Agent Pipeline</h2>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              SSE Streaming
            </span>
          </div>
          <button
            onClick={runLivePipeline}
            disabled={streaming}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-lg shadow-cyan-500/20 disabled:opacity-60 transition-all"
          >
            {streaming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {streaming ? `Streaming (${streamProgress}%)…` : 'Run Full AI Pipeline'}
          </button>
        </div>

        {/* Live progress bar & stream log console */}
        {(streaming || streamLogs.length > 0) && (
          <div className="mb-5 rounded-xl border border-cyan-500/25 bg-slate-950/90 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                <Terminal className="w-3.5 h-3.5" /> Live Stream Output
              </span>
              <span className="font-mono text-slate-400">{streamProgress}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${streamProgress}%` }}
              />
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-300 max-h-32 overflow-y-auto">
              {streamLogs.map((line, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-500">›</span>
                  <span>{line}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="bg-blue-500/5 ring-1 ring-blue-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 flex items-center justify-center">
                <Brain className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-400">Step 1 · Discovery</p>
                <p className="text-xs text-slate-500">LiteLLM · Groq Qwen</p>
              </div>
              <span className="ml-auto text-lg font-black text-slate-700">1</span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">Find potential sponsors using AI web discovery</p>
            <button
              onClick={runDiscovery}
              disabled={discoveryStatus === 'running' || streaming}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                discoveryStatus === 'done'
                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  : discoveryStatus === 'error'
                  ? 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30'
                  : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg hover:shadow-blue-500/25'
              } disabled:opacity-50`}
            >
              {discoveryStatus === 'running' ? <><Loader2 className="w-3 h-3 animate-spin" /> Running…</>
                : discoveryStatus === 'done' ? <><CheckCircle className="w-3 h-3" /> Done</>
                : discoveryStatus === 'error' ? <><AlertCircle className="w-3 h-3" /> Retry Discovery</>
                : 'Run Discovery'}
            </button>
          </div>

          {/* Step 2 */}
          <div className="bg-purple-500/5 ring-1 ring-purple-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-purple-500/15 flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-purple-400">Step 2 · Matchmaking</p>
                <p className="text-xs text-slate-500">ChromaDB ONNX + LLM</p>
              </div>
              <span className="ml-auto text-lg font-black text-slate-700">2</span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">Score compatibility with semantic vectors + reasoning</p>
            <button
              onClick={runMatchmaking}
              disabled={matchingStatus === 'running' || streaming}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                matchingStatus === 'done'
                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'bg-purple-600 hover:bg-purple-500 text-white hover:shadow-lg hover:shadow-purple-500/25'
              } disabled:opacity-50`}
            >
              {matchingStatus === 'running' ? <><Loader2 className="w-3 h-3 animate-spin" /> Scoring…</>
                : matchingStatus === 'done' ? <><CheckCircle className="w-3 h-3" /> Done</>
                : 'Run Matchmaking'}
            </button>
          </div>

          {/* Step 3 info */}
          <div className="bg-emerald-500/5 ring-1 ring-emerald-500/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-400">Step 3 · Proposals</p>
                <p className="text-xs text-slate-500">Guardrails + PDF Export</p>
              </div>
              <span className="ml-auto text-lg font-black text-slate-700">3</span>
            </div>
            <p className="text-xs text-slate-500 mb-3 leading-relaxed">Draft proposals with human approval gate & PDF export</p>
            <p className="text-xs text-slate-600 italic">Click "Generate Proposal" on any match below ↓</p>
          </div>
        </div>
      </div>

      {/* ── Sponsor Matches ── */}
      {matches.length > 0 && (
        <div className="glass border border-white/10 rounded-2xl animate-fade-in-up delay-200">
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <div>
              <h2 className="text-sm font-semibold text-white">Sponsor Matches</h2>
              <p className="text-xs text-slate-500 mt-0.5">{matches.length} sponsors ranked by AI compatibility</p>
            </div>
            {matches.some((m) => m.applied) && (
              <span className="text-xs px-3 py-1 rounded-full font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {matches.filter((m) => m.applied).length} sponsor application{matches.filter((m) => m.applied).length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="divide-y divide-white/5">
            {matches.map((match, i) => (
              <div key={match.id} className="flex items-start gap-4 p-5 hover:bg-white/5 transition-colors animate-fade-in-up" style={{ animationDelay: `${0.2 + i * 0.04}s` }}>
                {/* Company icon + score */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 ring-1 ring-white/10 flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black ring-1 ${scoreColor(match.compatibility_score)}`}>
                    <Star className="w-3 h-3" />
                    {match.compatibility_score}
                  </div>
                  <p className="text-xs text-slate-600 text-center">{getScoreLabel(match.compatibility_score)}</p>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-1">
                    <span className="font-bold text-white text-sm">{match.company_name}</span>
                    <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">{match.industry}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${matchStatusCls[match.status] ?? matchStatusCls.pending}`}>
                      {match.status}
                    </span>
                    {match.applied && (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle className="w-3 h-3" />
                        Sponsor Applied{match.applied_tier ? ` · ${match.applied_tier}` : ''}
                        {match.applied_at ? ` · ${formatDate(match.applied_at)}` : ''}
                      </span>
                    )}
                    {match.website && (
                      <a
                        href={match.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        <Globe className="w-3 h-3" /> Website
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{match.rationale}</p>
                </div>

                {/* Generate proposal */}
                <div className="flex-shrink-0">
                  <button
                    onClick={() => generateProposal(match.id)}
                    disabled={generatingProposal === match.id}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-xs font-bold disabled:opacity-50 transition-all hover:shadow-lg hover:shadow-emerald-500/25"
                  >
                    {generatingProposal === match.id ? (
                      <><Loader2 className="w-3 h-3 animate-spin" /> Generating…</>
                    ) : (
                      <><MessageSquare className="w-3 h-3" /> Generate Proposal</>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {matches.length === 0 && !loadingEvent && (
        <div className="glass border border-white/10 rounded-2xl p-10 text-center animate-fade-in-up delay-200">
          <Users className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 font-medium text-sm">No matches yet</p>
          <p className="text-slate-600 text-xs mt-1">Run Discovery then Matchmaking above to find sponsors</p>
        </div>
      )}
    </div>
  )
}
