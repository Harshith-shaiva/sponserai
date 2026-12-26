import { Link } from 'react-router-dom'
import {
  Zap, Users, CheckCircle,
  ArrowRight, Calendar, MapPin, Lightbulb, Rocket,
  Cpu, Leaf, HeartPulse, Coins, Globe, GraduationCap, Trophy, ChevronRight,
  Building2, Check,
} from 'lucide-react'

const navLinks = [
  { label: 'Events',       href: '#events' },
  { label: 'For you',      href: '#audiences' },
]

const audiences = [
  {
    icon: Calendar, title: 'For Event Organizers', tag: 'Raise funding faster',
    color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20',
    points: [
      'Post your event in minutes with domain, audience and budget',
      'Get an AI-ranked shortlist of best-fit sponsors',
      'Review and approve every AI-drafted proposal before it is sent',
      'Track applications, proposals and deals from one dashboard',
    ],
    cta: 'Post Your Event',
  },
  {
    icon: Building2, title: 'For Sponsors', tag: 'Reach the right audiences',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
    points: [
      'Browse live events by domain, audience size and budget',
      'View full event details and sponsorship tiers',
      'Apply to sponsor an event in a single click',
      'Respond to organizer proposals from your inbox',
    ],
    cta: 'Become a Sponsor',
  },
]

const previewMatches = [
  { name: 'Microsoft', industry: 'Technology', score: 94, tone: 'bg-emerald-400' },
  { name: 'Razorpay',  industry: 'Fintech',    score: 88, tone: 'bg-emerald-400' },
  { name: 'Amazon',    industry: 'E-commerce', score: 81, tone: 'bg-amber-400' },
]

const stats = [
  { value: '14+',  label: 'Live Events' },
  { value: '26+',  label: 'Sponsors' },
  { value: '$300K',label: 'Deals Closed' },
  { value: '100%', label: 'Human-approved' },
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
      <nav className="border-b border-white/10 px-6 lg:px-12 xl:px-16 py-4 sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md animate-fade-in-down">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center glow-card">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-white">SponsorAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-sm text-slate-400 hover:text-white transition-colors font-medium">
                {l.label}
              </a>
            ))}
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
      <section className="relative w-full px-6 lg:px-12 xl:px-16 pt-24 pb-16 text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-[250px] h-[250px] bg-cyan-600/6 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 px-4 py-1.5 rounded-full text-sm font-medium mb-8 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
            </span>
            AI-powered sponsorship marketplace — 14 events live now
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-[1.1] tracking-tight animate-fade-in-up delay-100">
            Connect Events with the
            <br />
            <span className="gradient-text">Right Sponsors</span>
            <span className="text-white"> — Instantly</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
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
          <div className="flex items-center justify-center gap-x-6 gap-y-2 flex-wrap mt-8 text-xs text-slate-500 animate-fade-in-up delay-300">
            {['Free to start', 'Human-approved proposals', 'Full audit trail'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> {t}
              </span>
            ))}
          </div>

          {/* Product preview */}
          <div className="relative max-w-3xl mx-auto mt-16 text-left animate-fade-in-up delay-400">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-emerald-600/20 blur-2xl rounded-3xl pointer-events-none" />
            <div className="relative glass border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-black/20">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-3 text-xs text-slate-500">DevFest India 2025 · Sponsor Matches</span>
              </div>
              <div className="p-5 space-y-3">
                {previewMatches.map((m) => (
                  <div key={m.name} className="flex items-center gap-4 bg-slate-900/60 border border-white/5 rounded-xl px-4 py-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-800 ring-1 ring-white/10 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.industry}</p>
                    </div>
                    <div className="hidden sm:block w-40">
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${m.tone}`} style={{ width: `${m.score}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-emerald-400 w-10 text-right">{m.score}</span>
                    <span className="hidden sm:inline text-xs px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 font-medium">
                      Draft proposal
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="border-y border-white/10 bg-white/3 animate-fade-in-up delay-400">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, i) => (
            <div key={stat.label} className={`animate-fade-in-up delay-${(i + 1) * 100}`}>
              <div className="text-5xl font-black gradient-text mb-2">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Ongoing Events ── */}
      <section id="events" className="w-full px-6 lg:px-12 xl:px-16 py-24 scroll-mt-20">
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

      {/* ── Audiences ── */}
      <section id="audiences" className="w-full px-6 lg:px-12 xl:px-16 py-8 pb-24 scroll-mt-20">
        <div className="text-center mb-14 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-white mb-3">Built for Both Sides of the Deal</h2>
          <p className="text-slate-400 text-lg">One platform for organizers seeking funding and sponsors seeking reach</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {audiences.map((a, i) => (
            <div
              key={a.title}
              className={`glass border ${a.border} rounded-2xl p-8 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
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

      {/* ── Event Ideas for New Organisers ── */}
      <section className="w-full px-6 lg:px-12 xl:px-16 py-8 pb-24">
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
      <footer className="border-t border-white/10 animate-fade-in">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">SponsorAI</span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              The agentic AI sponsorship marketplace connecting events with the sponsors that fit them best.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              {navLinks.map((l) => (
                <li key={l.href}><a href={l.href} className="hover:text-white transition-colors">{l.label}</a></li>
              ))}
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
    </div>
  )
}
