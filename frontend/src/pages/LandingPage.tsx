import { Link } from 'react-router-dom'
import { Zap, Users, Brain, MessageSquare, BarChart3, Shield, CheckCircle, ArrowRight, Search, Star } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Discovery',
    description: 'Discovery Agent uses Groq LLaMA-70B to find best-fit sponsors based on your event domain, audience, and budget.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    glow: 'hover:shadow-blue-500/20',
  },
  {
    icon: Users,
    title: 'Smart Matchmaking',
    description: 'Matchmaking Agent scores sponsor-event compatibility using ChromaDB vector similarity and LLM reasoning.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
    glow: 'hover:shadow-purple-500/20',
  },
  {
    icon: MessageSquare,
    title: 'Automated Proposals',
    description: 'Communication Agent crafts personalized sponsorship proposals. You review and approve before anything is sent.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    glow: 'hover:shadow-emerald-500/20',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    description: 'Analytics Agent tracks conversion rates, deal values, and generates AI-powered insights for smarter decisions.',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10 border-orange-500/20',
    glow: 'hover:shadow-orange-500/20',
  },
  {
    icon: Shield,
    title: 'Built-in Guardrails',
    description: 'Every proposal passes through LLaMA-Guard content moderation. Human-in-the-loop approval ensures quality.',
    color: 'text-rose-400',
    bg: 'bg-rose-500/10 border-rose-500/20',
    glow: 'hover:shadow-rose-500/20',
  },
  {
    icon: Star,
    title: 'AI Governance',
    description: 'Full RBAC, audit trail, and agent permission system. Every AI action is logged and traceable.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10 border-cyan-500/20',
    glow: 'hover:shadow-cyan-500/20',
  },
]

const stats = [
  { value: '4', label: 'AI Agents' },
  { value: '5', label: 'LLM Models' },
  { value: '3', label: 'Dashboards' },
  { value: '100%', label: 'Human-approved' },
]

const pipeline = [
  { icon: Search,       label: 'Discovery',      desc: 'Finds sponsors',         color: 'text-blue-400',    ring: 'ring-blue-500/40',    bg: 'bg-blue-500/10' },
  { icon: Users,        label: 'Matchmaking',    desc: 'Scores compatibility',   color: 'text-purple-400',  ring: 'ring-purple-500/40',  bg: 'bg-purple-500/10' },
  { icon: MessageSquare,label: 'Communication',  desc: 'Writes proposals',       color: 'text-emerald-400', ring: 'ring-emerald-500/40', bg: 'bg-emerald-500/10' },
  { icon: BarChart3,    label: 'Analytics',      desc: 'Measures results',       color: 'text-orange-400',  ring: 'ring-orange-500/40',  bg: 'bg-orange-500/10' },
]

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
        {/* Background glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-1.5 rounded-full text-sm font-medium mb-8 animate-fade-in-up">
            <Zap className="w-3 h-3" />
            Agentic AI-Powered Platform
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

      {/* ── Agent Pipeline ── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
          <p className="text-slate-400 text-lg">4 specialized AI agents working in sequence</p>
        </div>
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          {pipeline.map((step, i) => (
            <div key={step.label} className="flex md:flex-col items-center gap-4 md:gap-0 flex-1 w-full animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
              {/* Node */}
              <div className={`relative w-16 h-16 rounded-2xl ${step.bg} ring-1 ${step.ring} flex items-center justify-center flex-shrink-0 animate-float`} style={{ animationDelay: `${i * 0.5}s` }}>
                <step.icon className={`w-7 h-7 ${step.color}`} />
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-slate-800 border border-white/10 rounded-full text-xs flex items-center justify-center text-slate-400 font-bold">{i + 1}</span>
              </div>
              <div className="md:mt-4 text-center md:text-center">
                <p className={`font-semibold ${step.color} text-sm`}>{step.label}</p>
                <p className="text-slate-500 text-xs mt-0.5">{step.desc}</p>
              </div>
              {/* Connector arrow */}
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
