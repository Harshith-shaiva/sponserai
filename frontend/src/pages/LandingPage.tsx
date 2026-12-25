import { Link } from 'react-router-dom'
import {
  Zap, Users, Brain, MessageSquare, BarChart3, Shield, CheckCircle,
  ArrowRight, Search, Star, Calendar, MapPin, Lightbulb, Rocket,
  Cpu, Leaf, HeartPulse, Coins, Globe, GraduationCap, Trophy, ChevronRight,
} from 'lucide-react'

const features = [
  { icon: Brain,        title: 'AI-Powered Discovery',  description: 'Discovery Agent uses Groq LLaMA-70B to find best-fit sponsors based on your event domain, audience, and budget.', color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/20',    glow: 'hover:shadow-blue-500/20' },
  { icon: Users,        title: 'Smart Matchmaking',      description: 'Matchmaking Agent scores sponsor-event compatibility using ChromaDB vector similarity and LLM reasoning.',          color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/20',  glow: 'hover:shadow-purple-500/20' },
  { icon: MessageSquare,title: 'Automated Proposals',    description: 'Communication Agent crafts personalized sponsorship proposals. You review and approve before anything is sent.',    color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', glow: 'hover:shadow-emerald-500/20' },
  { icon: BarChart3,    title: 'Analytics & Insights',   description: 'Analytics Agent tracks conversion rates, deal values, and generates AI-powered insights for smarter decisions.',    color: 'text-orange-400',  bg: 'bg-orange-500/10 border-orange-500/20',  glow: 'hover:shadow-orange-500/20' },
  { icon: Shield,       title: 'Built-in Guardrails',    description: 'Every proposal passes through LLaMA-Guard content moderation. Human-in-the-loop approval ensures quality.',        color: 'text-rose-400',    bg: 'bg-rose-500/10 border-rose-500/20',      glow: 'hover:shadow-rose-500/20' },
  { icon: Star,         title: 'AI Governance',          description: 'Full RBAC, audit trail, and agent permission system. Every AI action is logged and traceable.',                    color: 'text-cyan-400',    bg: 'bg-cyan-500/10 border-cyan-500/20',      glow: 'hover:shadow-cyan-500/20' },
]

const stats = [
  { value: '14+',  label: 'Live Events' },
  { value: '26+',  label: 'Sponsors' },
  { value: '$300K',label: 'Deals Closed' },
  { value: '100%', label: 'Human-approved' },
]

const pipeline = [
  { icon: Search,        label: 'Discovery',     desc: 'Finds sponsors',       color: 'text-blue-400',    ring: 'ring-blue-500/40',    bg: 'bg-blue-500/10' },
  { icon: Users,         label: 'Matchmaking',   desc: 'Scores compatibility', color: 'text-purple-400',  ring: 'ring-purple-500/40',  bg: 'bg-purple-500/10' },
  { icon: MessageSquare, label: 'Communication', desc: 'Writes proposals',     color: 'text-emerald-400', ring: 'ring-emerald-500/40', bg: 'bg-emerald-500/10' },
  { icon: BarChart3,     label: 'Analytics',     desc: 'Measures results',     color: 'text-orange-400',  ring: 'ring-orange-500/40',  bg: 'bg-orange-500/10' },
]

// ── Ongoing / Featured Events (static showcase on landing page) ───────────────
const ongoingEvents = [
  {
    title: 'DevFest India 2025',
    subtitle: 'Google Developer Festival',
    domain: 'Technology',
    location: 'Hyderabad, India',
    date: 'Jul 12, 2025',
    audience: '800+',
    status: 'active',
    matches: 5,
    gradient: 'from-blue-600/30 to-cyan-600/20',
    accent: 'text-blue-400',
    ring: 'ring-blue-500/30',
    icon: Cpu,
  },
  {
    title: 'ClimateHack 2025',
    subtitle: 'Carbon & Sustainability Hackathon',
    domain: 'Environment',
    location: 'Delhi, India',
    date: 'Sep 20, 2025',
    audience: '400+',
    status: 'active',
    matches: 4,
    gradient: 'from-emerald-600/30 to-green-600/20',
    accent: 'text-emerald-400',
    ring: 'ring-emerald-500/30',
    icon: Leaf,
  },
  {
    title: 'FinX Summit 2025',
    subtitle: 'Next-Gen Finance & Banking Hackathon',
    domain: 'Finance',
    location: 'Mumbai, India',
    date: 'Oct 18, 2025',
    audience: '350+',
    status: 'active',
    matches: 5,
    gradient: 'from-orange-600/30 to-amber-600/20',
    accent: 'text-orange-400',
    ring: 'ring-orange-500/30',
    icon: Coins,
  },
  {
    title: 'AIxHealth 2025',
    subtitle: 'Medical AI Hackathon',
    domain: 'Healthcare',
    location: 'Bangalore, India',
    date: 'Nov 8, 2025',
    audience: '300+',
    status: 'matched',
    matches: 4,
    gradient: 'from-rose-600/30 to-pink-600/20',
    accent: 'text-rose-400',
    ring: 'ring-rose-500/30',
    icon: HeartPulse,
  },
  {
    title: 'WomenInTech Summit',
    subtitle: 'Hack the Gender Gap 2025',
    domain: 'Technology',
    location: 'Chennai, India',
    date: 'Oct 30, 2025',
    audience: '420+',
    status: 'active',
    matches: 4,
    gradient: 'from-purple-600/30 to-violet-600/20',
    accent: 'text-purple-400',
    ring: 'ring-purple-500/30',
    icon: Globe,
  },
  {
    title: 'Smart India Hackathon',
    subtitle: 'Regional Round 2025',
    domain: 'Technology',
    location: 'Pune, India',
    date: 'Aug 5, 2025',
    audience: '600+',
    status: 'active',
    matches: 5,
    gradient: 'from-indigo-600/30 to-blue-600/20',
    accent: 'text-indigo-400',
    ring: 'ring-indigo-500/30',
    icon: Trophy,
  },
]

// ── Event Ideas for new organisers ──────────────────────────────────────────
const eventIdeas = [
  {
    icon: Cpu,
    title: 'AI & Automation Hackathon',
    description: 'Challenge students to build LLM-powered tools, automation pipelines or AI agents in 36–48 hours. High sponsor demand from tech companies.',
    tags: ['Technology', 'AI/ML'],
    sponsorFit: 'Google, Microsoft, AWS, IBM',
    budgetRange: '$15K–$40K',
    color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20',
  },
  {
    icon: Leaf,
    title: 'GreenTech Climate Hackathon',
    description: 'Focus on renewable energy, carbon tracking and sustainable agriculture. Growing category with strong CSR budget from EV and energy companies.',
    tags: ['Environment', 'CleanTech'],
    sponsorFit: 'Ola Electric, Tata, NTPC',
    budgetRange: '$10K–$30K',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
  },
  {
    icon: Coins,
    title: 'FinTech Innovation Sprint',
    description: 'Two-day event for MBA and engineering students solving digital payments, lending and insurance problems. Banks and payment fintechs actively sponsor.',
    tags: ['Finance', 'FinTech'],
    sponsorFit: 'Razorpay, Paytm, HDFC Bank',
    budgetRange: '$8K–$25K',
    color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20',
  },
  {
    icon: HeartPulse,
    title: 'HealthTech & MedAI Hackathon',
    description: 'Bring together medical and engineering students to build AI diagnostics, telemedicine and mental health tools. Fast-growing sponsor category.',
    tags: ['Healthcare', 'AI/ML'],
    sponsorFit: 'IBM, Apollo, Practo, AWS',
    budgetRange: '$8K–$22K',
    color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20',
  },
  {
    icon: GraduationCap,
    title: 'Open Source Contribution Sprint',
    description: 'Multi-day event connecting students with real OSS projects — Linux, Mozilla, Kubernetes. Great for developer-tools companies looking for talent.',
    tags: ['Technology', 'Open Source'],
    sponsorFit: 'GitHub, JetBrains, Zoho',
    budgetRange: '$10K–$28K',
    color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20',
  },
  {
    icon: Rocket,
    title: 'Startup Weekend & Pitchfest',
    description: '54-hour startup idea-to-pitch event. Attract entrepreneurship-minded students, mentors and VCs. Sponsors gain early access to promising founders.',
    tags: ['Entrepreneurship', 'Technology'],
    sponsorFit: 'Flipkart, Nykaa, Swiggy',
    budgetRange: '$5K–$18K',
    color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20',
  },
]

const statusStyles: Record<string, { label: string; cls: string }> = {
  active:  { label: 'Live',    cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  matched: { label: 'Matched', cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  draft:   { label: 'Draft',   cls: 'bg-slate-700/50 text-slate-400 border border-slate-600/40' },
  closed:  { label: 'Closed',  cls: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className="border-b border-white/10 px-6 py-4 sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md animate-fade-in-down">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center glow-card">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-white">SponsorAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors font-medium">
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
      <section className="relative max-w-6xl mx-auto px-6 py-28 text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-[250px] h-[250px] bg-cyan-600/6 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-1.5 rounded-full text-sm font-medium mb-8 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
            </span>
            Agentic AI-Powered Platform — 14 Events Live Now
          </div>
          <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight tracking-tight animate-fade-in-up delay-100">
            Connect Events with the
            <br />
            <span className="gradient-text">Right Sponsors</span>
            <span className="text-white"> — Instantly</span>
          </h1>
          <p className="text-lg text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            SponsorAI uses multi-agent AI to match college events, hackathons, and skill programs
            with ideal sponsors — handling discovery, matchmaking, proposals, and deal management end-to-end.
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
              to="/register"
              className="flex items-center gap-2 border border-white/20 hover:border-white/40 text-slate-300 hover:text-white px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 text-base hover:bg-white/5"
            >
              Become a Sponsor
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="border-y border-white/10 bg-white/3 animate-fade-in-up delay-400">
        <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => (
            <div key={stat.label} className={`animate-fade-in-up delay-${(i + 1) * 100}`}>
              <div className="text-5xl font-black gradient-text mb-2">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Ongoing Events ── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="flex items-end justify-between mb-12 animate-fade-in-up">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-medium mb-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              Live on Platform
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Ongoing Events</h2>
            <p className="text-slate-400">Active hackathons & summits currently seeking sponsors</p>
          </div>
          <Link
            to="/register"
            className="hidden md:flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium"
          >
            View all events <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ongoingEvents.map((ev, i) => {
            const status = statusStyles[ev.status] ?? statusStyles.active
            const Icon = ev.icon
            return (
              <div
                key={ev.title}
                className={`glass border ${ev.ring} rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-default animate-fade-in-up`}
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                {/* Card header — gradient banner with icon */}
                <div className={`bg-gradient-to-br ${ev.gradient} border-b border-white/5 p-5 flex items-center justify-between`}>
                  <div className={`w-12 h-12 rounded-xl bg-black/30 backdrop-blur flex items-center justify-center ring-1 ${ev.ring}`}>
                    <Icon className={`w-6 h-6 ${ev.accent}`} />
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.cls}`}>
                    {status.label}
                  </span>
                </div>
                {/* Card body */}
                <div className="p-5">
                  <h3 className="font-bold text-white text-base leading-tight">{ev.title}</h3>
                  <p className={`text-xs font-medium mt-0.5 mb-3 ${ev.accent}`}>{ev.subtitle}</p>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      {ev.location}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar className="w-3 h-3 flex-shrink-0" />
                      {ev.date}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Users className="w-3 h-3 flex-shrink-0" />
                      {ev.audience} participants
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-xs text-slate-500">
                      <span className={`font-semibold ${ev.accent}`}>{ev.matches}</span> sponsor matches
                    </span>
                    <Link
                      to="/register"
                      className={`text-xs font-medium ${ev.accent} hover:opacity-80 flex items-center gap-1 transition-opacity`}
                    >
                      Sponsor this <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── Agent Pipeline ── */}
      <section className="max-w-6xl mx-auto px-6 py-16 pb-24">
        <div className="text-center mb-16 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
          <p className="text-slate-400 text-lg">4 specialized AI agents working in sequence</p>
        </div>
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          {pipeline.map((step, i) => (
            <div key={step.label} className="flex md:flex-col items-center gap-4 md:gap-0 flex-1 w-full animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className={`relative w-16 h-16 rounded-2xl ${step.bg} ring-1 ${step.ring} flex items-center justify-center flex-shrink-0 animate-float`} style={{ animationDelay: `${i * 0.5}s` }}>
                <step.icon className={`w-7 h-7 ${step.color}`} />
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-slate-800 border border-white/10 rounded-full text-xs flex items-center justify-center text-slate-400 font-bold">{i + 1}</span>
              </div>
              <div className="md:mt-4 text-center md:text-center">
                <p className={`font-semibold ${step.color} text-sm`}>{step.label}</p>
                <p className="text-slate-500 text-xs mt-0.5">{step.desc}</p>
              </div>
              {i < pipeline.length - 1 && (
                <div className="hidden md:flex absolute items-center text-slate-700" style={{ left: `calc(${(i + 1) * 25}% - 12px)`, top: '28px' }}>
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="max-w-6xl mx-auto px-6 py-8 pb-24">
        <div className="text-center mb-16 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-white mb-3">Powered by 4 Specialized AI Agents</h2>
          <p className="text-slate-400 text-lg">Each agent handles a distinct phase of the sponsorship lifecycle</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`glass border rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl ${f.glow} hover:-translate-y-1 cursor-default animate-fade-in-up`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className={`w-11 h-11 rounded-xl ${f.bg} border flex items-center justify-center mb-4`}>
                <f.icon className={`w-5 h-5 ${f.color}`} />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Event Ideas for New Organisers ── */}
      <section className="max-w-6xl mx-auto px-6 py-8 pb-24">
        <div className="text-center mb-14 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-xs font-medium mb-4">
            <Lightbulb className="w-3 h-3" />
            For First-Time Organisers
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">Not Sure What Event to Host?</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Here are 6 high-demand event formats that consistently attract strong sponsors and engaged audiences across India.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {eventIdeas.map((idea, i) => {
            const Icon = idea.icon
            return (
              <div
                key={idea.title}
                className={`glass border ${idea.border} rounded-2xl p-6 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 animate-fade-in-up`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={`w-11 h-11 rounded-xl ${idea.bg} border ${idea.border} flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${idea.color}`} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{idea.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{idea.description}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {idea.tags.map((tag) => (
                    <span key={tag} className={`text-xs px-2 py-0.5 rounded-full ${idea.bg} ${idea.color} border ${idea.border} font-medium`}>
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="pt-3 border-t border-white/5 space-y-1.5">
                  <div className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="text-slate-600 w-16 flex-shrink-0">Sponsors:</span>
                    <span className="text-slate-400">{idea.sponsorFit}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="text-slate-600 w-16 flex-shrink-0">Budget:</span>
                    <span className={`font-semibold ${idea.color}`}>{idea.budgetRange}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="text-center mt-10 animate-fade-in-up">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-xl hover:shadow-purple-500/30"
          >
            <Rocket className="w-4 h-4" />
            Post Your Event Now
          </Link>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-20 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/15 via-purple-600/10 to-emerald-600/10 pointer-events-none" />
        <div className="absolute inset-0 border-y border-white/10 pointer-events-none" />
        <div className="relative max-w-2xl mx-auto px-6 animate-fade-in-up">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to find your perfect sponsors?</h2>
          <p className="text-slate-400 mb-10 text-lg">
            Join organizers and sponsors already using SponsorAI to close better deals, faster.
          </p>
          <div className="flex items-center justify-center gap-6 flex-wrap mb-10">
            {['No credit card required', 'Free to start', 'AI-powered matching'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-400">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                {item}
              </div>
            ))}
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-slate-900 px-10 py-3.5 rounded-xl font-bold hover:bg-slate-100 transition-all duration-200 text-base hover:shadow-xl"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/10 py-8 text-center animate-fade-in">
        <div className="flex items-center justify-center gap-2 text-slate-600">
          <Zap className="w-4 h-4 text-blue-500" />
          <span className="text-sm">SponsorAI — Agentic AI-Powered Sponsorship Marketplace</span>
        </div>
      </footer>
    </div>
  )
}
