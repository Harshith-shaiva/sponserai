import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Zap, Users, CheckCircle, ArrowRight, Calendar, MapPin, Lightbulb, Rocket,
  Cpu, Leaf, HeartPulse, Coins, Globe, GraduationCap, Trophy,
  Building2, Check, Search, Sparkles, Calculator, ShieldCheck, Brain,
  FileText, X, Loader2, SlidersHorizontal,
} from 'lucide-react'
import api from '@/lib/api'

interface PublicEvent {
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
}

interface PublicStats {
  live_events: number
  total_sponsors: number
  total_matches: number
  total_deal_value: number
  guardrail_pass_rate: number
  proposals_sent: number
}

interface PreviewMatch {
  id: string
  company_name: string
  industry: string
  sponsorship_budget: string
  preferred_domains: string[]
  compatibility_score: number
  rationale: string
}

const navLinks = [
  { label: 'Events', href: '#events' },
  { label: 'Live Demo', href: '#matchmaker' },
  { label: 'Pipeline', href: '#pipeline' },
  { label: 'For you', href: '#audiences' },
]

const domainMeta: Record<string, { icon: React.ElementType; gradient: string; accent: string; ring: string }> = {
  Technology:  { icon: Cpu,           gradient: 'from-blue-600/30 to-cyan-600/20',     accent: 'text-blue-400',    ring: 'ring-blue-500/30' },
  Environment: { icon: Leaf,          gradient: 'from-emerald-600/30 to-green-600/20', accent: 'text-emerald-400', ring: 'ring-emerald-500/30' },
  Finance:     { icon: Coins,         gradient: 'from-orange-600/30 to-amber-600/20',  accent: 'text-orange-400',  ring: 'ring-orange-500/30' },
  Healthcare:  { icon: HeartPulse,    gradient: 'from-rose-600/30 to-pink-600/20',     accent: 'text-rose-400',    ring: 'ring-rose-500/30' },
  Education:   { icon: GraduationCap, gradient: 'from-cyan-600/30 to-sky-600/20',      accent: 'text-cyan-400',    ring: 'ring-cyan-500/30' },
  'AI/ML':     { icon: Sparkles,      gradient: 'from-violet-600/30 to-purple-600/20', accent: 'text-violet-400',  ring: 'ring-violet-500/30' },
  default:     { icon: Trophy,        gradient: 'from-indigo-600/30 to-blue-600/20',   accent: 'text-indigo-400',  ring: 'ring-indigo-500/30' },
}

function getDomainStyle(domain: string) {
  return domainMeta[domain] ?? domainMeta.default
}

const statusStyles: Record<string, { label: string; cls: string }> = {
  active:  { label: 'Live',    cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  matched: { label: 'Matched', cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  draft:   { label: 'Draft',   cls: 'bg-slate-700/50 text-slate-400 border border-slate-600/40' },
  closed:  { label: 'Closed',  cls: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
}

const pipelineSteps = [
  {
    step: '01',
    icon: Brain,
    title: 'Discovery Agent',
    desc: 'Scans industries and indexes relevant sponsor profiles into persistent vector memory.',
    tech: 'LiteLLM · Web Tools',
    accent: 'text-cyan-400',
    border: 'border-cyan-500/30',
    bg: 'bg-cyan-500/10',
  },
  {
    step: '02',
    icon: Sparkles,
    title: 'Semantic Matchmaker',
    desc: 'Scores event ↔ sponsor compatibility via ChromaDB ONNX embeddings and LLM reasoning.',
    tech: 'ChromaDB · SSE Stream',
    accent: 'text-purple-400',
    border: 'border-purple-500/30',
    bg: 'bg-purple-500/10',
  },
  {
    step: '03',
    icon: FileText,
    title: 'Proposal & Guardrails',
    desc: 'Drafts tailored proposals with automated safety checks and one-click PDF export.',
    tech: 'Guardrails · PDF Deck',
    accent: 'text-blue-400',
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/10',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'Human Approval & ROI',
    desc: 'Organizers approve every outreach before send, backed by full audit logs & ROI modeling.',
    tech: 'RBAC · Audit Trail',
    accent: 'text-emerald-400',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/10',
  },
]

const audiences = [
  {
    icon: Calendar, title: 'For Event Organizers', tag: 'Raise funding faster',
    color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20',
    points: [
      'Post your event in minutes with domain, audience and budget',
      'Run the live SSE multi-agent pipeline to shortlist best-fit sponsors',
      'Model sponsor ROI, customize tiers & export a PDF prospectus',
      'Review and approve every AI-drafted proposal before it is sent',
    ],
    cta: 'Post Your Event',
  },
  {
    icon: Building2, title: 'For Sponsors', tag: 'Reach the right audiences',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
    points: [
      'Browse real live events by domain, audience size and budget',
      'Compare projected CPM, leads, and sponsorship tiers up front',
      'Apply to sponsor an event in a single click',
      'Respond to organizer proposals and chat with AI Copilot',
    ],
    cta: 'Become a Sponsor',
  },
]

const eventIdeas = [
  {
    icon: Cpu,
    title: 'AI & Automation Hackathon',
    description: 'Challenge students to build LLM-powered tools, automation pipelines or AI agents in 36–48 hours.',
    tags: ['Technology', 'AI/ML'],
    sponsorFit: 'Google, Microsoft, AWS, IBM',
    budgetRange: '$15K–$40K',
    color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20',
  },
  {
    icon: Leaf,
    title: 'GreenTech Climate Hackathon',
    description: 'Focus on renewable energy, carbon tracking and sustainable agriculture with strong CSR backing.',
    tags: ['Environment', 'CleanTech'],
    sponsorFit: 'Ola Electric, Tata, NTPC',
    budgetRange: '$10K–$30K',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
  },
  {
    icon: Coins,
    title: 'FinTech Innovation Sprint',
    description: 'Two-day event solving digital payments, lending and insurance problems for fintech partners.',
    tags: ['Finance', 'FinTech'],
    sponsorFit: 'Razorpay, Paytm, HDFC Bank',
    budgetRange: '$8K–$25K',
    color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20',
  },
  {
    icon: HeartPulse,
    title: 'HealthTech & MedAI Hackathon',
    description: 'Bring medical and engineering talent together to build AI diagnostics and telemedicine apps.',
    tags: ['Healthcare', 'AI/ML'],
    sponsorFit: 'IBM, Apollo, Practo, AWS',
    budgetRange: '$8K–$22K',
    color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20',
  },
  {
    icon: GraduationCap,
    title: 'Open Source Contribution Sprint',
    description: 'Connect students with real OSS projects — great for developer-tools companies hiring talent.',
    tags: ['Technology', 'Open Source'],
    sponsorFit: 'GitHub, JetBrains, Zoho',
    budgetRange: '$10K–$28K',
    color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20',
  },
  {
    icon: Rocket,
    title: 'Startup Weekend & Pitchfest',
    description: '54-hour idea-to-pitch event attracting entrepreneurial students, mentors and active VCs.',
    tags: ['Entrepreneurship', 'Technology'],
    sponsorFit: 'Flipkart, Nykaa, Swiggy',
    budgetRange: '$5K–$18K',
    color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20',
  },
]

export default function LandingPage() {
  const [stats, setStats] = useState<PublicStats | null>(null)
  const [events, setEvents] = useState<PublicEvent[]>([])
  const [domains, setDomains] = useState<string[]>([])
  const [selectedDomain, setSelectedDomain] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [activeEvent, setActiveEvent] = useState<PublicEvent | null>(null)

  // Interactive Demo Matchmaker state
  const [demoDomain, setDemoDomain] = useState('Technology')
  const [demoAudience, setDemoAudience] = useState(600)
  const [demoBudget, setDemoBudget] = useState('$15K-$35K')
  const [demoKeywords, setDemoKeywords] = useState('AI agents cloud developer hackathon')
  const [demoMatches, setDemoMatches] = useState<PreviewMatch[]>([])
  const [demoLoading, setDemoLoading] = useState(false)

  useEffect(() => {
    api.get('/events/public/stats').then(({ data }) => setStats(data)).catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoadingEvents(true)
    const timer = setTimeout(() => {
      api
        .get('/events/public', {
          params: {
            domain: selectedDomain === 'All' ? undefined : selectedDomain,
            q: searchQuery.trim() || undefined,
            limit: 9,
          },
        })
        .then(({ data }) => {
          if (cancelled) return
          setEvents(data.events || [])
          if (Array.isArray(data.domains) && data.domains.length) {
            setDomains(data.domains)
          }
        })
        .catch(() => {
          if (!cancelled) setEvents([])
        })
        .finally(() => {
          if (!cancelled) setLoadingEvents(false)
        })
    }, 180)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [selectedDomain, searchQuery])

  const runDemoMatch = async () => {
    setDemoLoading(true)
    try {
      const { data } = await api.post('/events/public/preview-match', {
        domain: demoDomain,
        audience_size: demoAudience,
        budget_range: demoBudget,
        description: demoKeywords,
      })
      setDemoMatches(data.matches || [])
    } catch {
      setDemoMatches([])
    } finally {
      setDemoLoading(false)
    }
  }

  useEffect(() => {
    runDemoMatch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const statItems = [
    { value: stats ? `${stats.live_events}` : '—', label: 'Live Events' },
    { value: stats ? `${stats.total_sponsors}` : '—', label: 'Indexed Sponsors' },
    {
      value: stats
        ? stats.total_deal_value >= 1000
          ? `$${Math.round(stats.total_deal_value / 1000)}K`
          : `$${Math.round(stats.total_deal_value)}`
        : '—',
      label: 'Deals Tracked',
    },
    { value: stats ? `${stats.guardrail_pass_rate}%` : '100%', label: 'Guardrail Pass Rate' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="border-b border-white/10 px-6 lg:px-12 xl:px-16 py-4 sticky top-0 z-50 bg-slate-950/85 backdrop-blur-md animate-fade-in-down">
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center glow-card">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-white">SponsorAI</span>
          </div>

          <div className="hidden md:flex items-center gap-7">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-sm text-slate-400 hover:text-white transition-colors font-medium">
                {l.label}
              </a>
            ))}
            <Link to="/tools" className="inline-flex items-center gap-1.5 text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
              <Calculator className="w-3.5 h-3.5" /> ROI &amp; Tiers
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => window.dispatchEvent(new Event('sponsorai:open-palette'))}
              className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-400 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              Search
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-500">Ctrl+K</kbd>
            </button>
            <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors font-medium px-2">
              Sign in
            </Link>
            <Link
              to="/register"
              className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative w-full px-6 lg:px-12 xl:px-16 pt-20 pb-16 text-center overflow-hidden">
        <div className="scanline" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-[250px] h-[250px] bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 px-4 py-1.5 rounded-full text-sm font-medium mb-8 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            {stats ? `${stats.live_events} live events · ${stats.total_sponsors} sponsors indexed` : 'Multi-agent AI sponsorship marketplace'}
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-[1.1] tracking-tight animate-fade-in-up delay-100">
            Connect Events with the
            <br />
            <span className="gradient-text">Right Sponsors</span>
            <span className="text-white"> — Instantly</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            Live SSE multi-agent matchmaking, real-time AI Copilot, interactive ROI &amp; tier modeling,
            and one-click PDF proposals — built end-to-end for organizers and sponsors.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap animate-fade-in-up delay-300">
            <Link
              to="/register"
              className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/30 text-base"
            >
              Post Your Event
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/tools"
              className="flex items-center gap-2 border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 px-7 py-3.5 rounded-xl font-semibold transition-all duration-200 text-base"
            >
              <Calculator className="w-4 h-4" />
              Try ROI &amp; Tier Builder
            </Link>
          </div>
          <div className="flex items-center justify-center gap-x-6 gap-y-2 flex-wrap mt-8 text-xs text-slate-400 animate-fade-in-up delay-300">
            {['Live SSE Pipeline', 'AI Sponsorship Copilot', 'PDF Proposal Export', 'Human-approved'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Stats ── */}
      <section className="border-y border-white/10 bg-white/[0.02]">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {statItems.map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl md:text-5xl font-black gradient-text mb-2">{stat.value}</div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Interactive Live Demo Matchmaker ── */}
      <section id="matchmaker" className="w-full px-6 lg:px-12 xl:px-16 py-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 px-3 py-1 rounded-full text-xs font-medium mb-3">
              <Sparkles className="w-3 h-3" /> Interactive Live Demo — No Sign-Up Needed
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Test the Sponsor Matchmaker Live</h2>
            <p className="text-slate-400">Pick your event profile to rank real sponsors directly from our database.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 glass border border-cyan-500/20 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Event Parameters
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Domain</label>
                <select
                  value={demoDomain}
                  onChange={(e) => setDemoDomain(e.target.value)}
                  className="w-full bg-slate-950/90 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                >
                  {['Technology', 'AI/ML', 'Finance', 'Healthcare', 'Environment', 'Education'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">Expected Audience</span>
                  <span className="text-cyan-400 font-bold">{demoAudience.toLocaleString()} attendees</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={3000}
                  step={50}
                  value={demoAudience}
                  onChange={(e) => setDemoAudience(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Target Budget</label>
                <select
                  value={demoBudget}
                  onChange={(e) => setDemoBudget(e.target.value)}
                  className="w-full bg-slate-950/90 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                >
                  {['$5K-$15K', '$15K-$35K', '$35K-$75K', '$75K+'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Focus Keywords</label>
                <input
                  value={demoKeywords}
                  onChange={(e) => setDemoKeywords(e.target.value)}
                  placeholder="e.g. cloud, fintech, sustainability…"
                  className="w-full bg-slate-950/90 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                onClick={runDemoMatch}
                disabled={demoLoading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-cyan-500/20 disabled:opacity-60 transition-all"
              >
                {demoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {demoLoading ? 'Scoring sponsors…' : 'Find Best-Fit Sponsors'}
              </button>
            </div>

            <div className="lg:col-span-3 glass border border-white/10 rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Live Ranked Matches ({demoMatches.length})
                </span>
                <span className="text-[11px] text-emerald-400">Backed by SponsorAI DB</span>
              </div>

              {demoLoading && demoMatches.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-12 text-slate-400 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" /> Matching real sponsor profiles…
                </div>
              ) : demoMatches.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-12 text-slate-500 text-sm">
                  Click "Find Best-Fit Sponsors" to preview live matches.
                </div>
              ) : (
                <div className="space-y-3 flex-1">
                  {demoMatches.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-4 bg-slate-900/70 border border-white/5 hover:border-cyan-500/30 rounded-xl px-4 py-3 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-white">{m.company_name}</p>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
                            {m.industry}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{m.rationale}</p>
                      </div>
                      <div className="text-right flex-shrink-0 w-24">
                        <p className={`text-sm font-black ${m.compatibility_score >= 82 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {m.compatibility_score}%
                        </p>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${m.compatibility_score >= 82 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                            style={{ width: `${m.compatibility_score}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-slate-500">Want AI-drafted proposals for these sponsors?</span>
                <Link to="/register" className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300">
                  Launch Full Workspace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Public Events Explorer ── */}
      <section id="events" className="w-full px-6 lg:px-12 xl:px-16 py-20 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-medium mb-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              Real Database Feed
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Explore Live Events</h2>
            <p className="text-slate-400">Search and filter real active events seeking sponsors right now.</p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, city, or domain…"
              className="w-full bg-slate-900/90 border border-white/15 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
            />
          </div>
        </div>

        {/* Domain filter pills */}
        <div className="flex gap-2 flex-wrap mb-8">
          {['All', ...domains].map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDomain(d)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                selectedDomain === d
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-lg shadow-cyan-950/50'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {loadingEvents ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 glass rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="glass border border-white/10 rounded-2xl p-12 text-center">
            <Globe className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-300 font-medium">No live events matched your filter</p>
            <button
              onClick={() => {
                setSelectedDomain('All')
                setSearchQuery('')
              }}
              className="mt-3 text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((ev) => {
              const status = statusStyles[ev.status] ?? statusStyles.active
              const style = getDomainStyle(ev.domain)
              const Icon = style.icon
              return (
                <div
                  key={ev.id}
                  onClick={() => setActiveEvent(ev)}
                  className={`glass border ${style.ring} rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col`}
                >
                  <div className={`bg-gradient-to-br ${style.gradient} border-b border-white/5 p-5 flex items-center justify-between`}>
                    <div className={`w-11 h-11 rounded-xl bg-black/30 backdrop-blur flex items-center justify-center ring-1 ${style.ring}`}>
                      <Icon className={`w-5 h-5 ${style.accent}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/30 text-slate-200 border border-white/10">
                        {ev.domain}
                      </span>
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${status.cls}`}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-bold text-white text-base leading-tight mb-2 line-clamp-1">{ev.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-4 flex-1">{ev.description}</p>
                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <MapPin className="w-3 h-3 flex-shrink-0" /> {ev.location}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Calendar className="w-3 h-3 flex-shrink-0" /> {ev.date}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Users className="w-3 h-3 flex-shrink-0" /> {ev.audience_size.toLocaleString()} attendees · {ev.budget_range}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-white/5">
                      <span className="text-xs text-slate-500">
                        <span className={`font-semibold ${style.accent}`}>{ev.match_count}</span> sponsor match{ev.match_count === 1 ? '' : 'es'}
                      </span>
                      <span className={`text-xs font-medium ${style.accent} flex items-center gap-1`}>
                        View details <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* ── Animated Multi-Agent Pipeline Visualizer ── */}
      <section id="pipeline" className="w-full px-6 lg:px-12 xl:px-16 py-20 border-y border-white/10 bg-white/[0.015] scroll-mt-20">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-purple-400 mb-3">
            <Zap className="w-3.5 h-3.5" /> Architecture
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">4-Stage Agentic AI Pipeline</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Every step streams progress in real time via Server-Sent Events with safety guardrails and human sign-off.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {pipelineSteps.map((p) => {
            const Icon = p.icon
            return (
              <div key={p.step} className={`glass border ${p.border} rounded-2xl p-6 relative overflow-hidden`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl ${p.bg} border ${p.border} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${p.accent}`} />
                  </div>
                  <span className="font-mono text-2xl font-black text-white/10">{p.step}</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">{p.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{p.desc}</p>
                <span className={`inline-block text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full ${p.bg} ${p.accent} border ${p.border}`}>
                  {p.tech}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── Audiences ── */}
      <section id="audiences" className="w-full px-6 lg:px-12 xl:px-16 py-20 scroll-mt-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">Built for Both Sides of the Deal</h2>
          <p className="text-slate-400 text-lg">One platform for organizers seeking funding and sponsors seeking reach</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {audiences.map((a) => (
            <div key={a.title} className={`glass border ${a.border} rounded-2xl p-8 hover:-translate-y-1 transition-all duration-300`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-11 h-11 rounded-xl ${a.bg} border ${a.border} flex items-center justify-center`}>
                  <a.icon className={`w-5 h-5 ${a.color}`} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{a.title}</h3>
                  <p className={`text-xs font-medium ${a.color}`}>{a.tag}</p>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {a.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle className={`w-4 h-4 ${a.color} flex-shrink-0 mt-0.5`} />
                    {p}
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`inline-flex items-center gap-2 text-sm font-semibold ${a.color} hover:opacity-80 transition-opacity`}>
                {a.cta} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Event Ideas ── */}
      <section className="w-full px-6 lg:px-12 xl:px-16 pb-24">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-xs font-medium mb-4">
            <Lightbulb className="w-3 h-3" /> For First-Time Organizers
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">High-Demand Event Formats</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {eventIdeas.map((idea) => {
            const Icon = idea.icon
            return (
              <div key={idea.title} className={`glass border ${idea.border} rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300`}>
                <div className={`w-11 h-11 rounded-xl ${idea.bg} border ${idea.border} flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${idea.color}`} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{idea.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{idea.description}</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {idea.tags.map((tag) => (
                    <span key={tag} className={`text-xs px-2 py-0.5 rounded-full ${idea.bg} ${idea.color} border ${idea.border} font-medium`}>
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="pt-3 border-t border-white/5 space-y-1 text-xs text-slate-400">
                  <p><span className="text-slate-600">Sponsors:</span> {idea.sponsorFit}</p>
                  <p><span className="text-slate-600">Budget:</span> <span className={`font-semibold ${idea.color}`}>{idea.budgetRange}</span></p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-20 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/15 via-purple-600/10 to-emerald-600/10 pointer-events-none" />
        <div className="absolute inset-0 border-y border-white/10 pointer-events-none" />
        <div className="relative max-w-2xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to close sponsorships faster?</h2>
          <p className="text-slate-400 mb-8 text-lg">
            Launch your event, stream the AI pipeline, and export sponsor-ready PDF decks in minutes.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-3.5 rounded-xl font-bold hover:bg-slate-100 transition-all text-base"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 border border-white/25 hover:border-white/50 text-white px-7 py-3.5 rounded-xl font-semibold transition-all text-base"
            >
              <Calculator className="w-4 h-4" /> Open ROI Calculator
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/10">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">SponsorAI</span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Agentic AI sponsorship marketplace with live SSE streaming, ROI modeling, and human-approved outreach.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              {navLinks.map((l) => (
                <li key={l.href}><a href={l.href} className="hover:text-white transition-colors">{l.label}</a></li>
              ))}
              <li><Link to="/tools" className="hover:text-white transition-colors">ROI &amp; Tier Builder</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Account</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/login" className="hover:text-white transition-colors">Sign in</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Create account</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 py-5 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} SponsorAI. All rights reserved.
        </div>
      </footer>

      {/* ── Event Detail Modal ── */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="w-full max-w-lg glass border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-2">
                  {activeEvent.domain}
                </span>
                <h3 className="text-xl font-black text-white">{activeEvent.title}</h3>
              </div>
              <button
                onClick={() => setActiveEvent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{activeEvent.description}</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/70 rounded-xl p-3 border border-white/5">
                  <p className="text-slate-500 mb-0.5">Location</p>
                  <p className="text-white font-semibold">{activeEvent.location}</p>
                </div>
                <div className="bg-slate-900/70 rounded-xl p-3 border border-white/5">
                  <p className="text-slate-500 mb-0.5">Date</p>
                  <p className="text-white font-semibold">{activeEvent.date}</p>
                </div>
                <div className="bg-slate-900/70 rounded-xl p-3 border border-white/5">
                  <p className="text-slate-500 mb-0.5">Audience</p>
                  <p className="text-white font-semibold">{activeEvent.audience_size.toLocaleString()} attendees</p>
                </div>
                <div className="bg-slate-900/70 rounded-xl p-3 border border-white/5">
                  <p className="text-slate-500 mb-0.5">Budget Range</p>
                  <p className="text-emerald-400 font-semibold">{activeEvent.budget_range}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Link
                  to="/register"
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-sm font-bold transition-colors"
                >
                  Apply to Sponsor <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={`/tools?event=${encodeURIComponent(activeEvent.title)}&audience=${activeEvent.audience_size}`}
                  className="flex items-center justify-center gap-1.5 border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  <Calculator className="w-4 h-4" /> ROI
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
