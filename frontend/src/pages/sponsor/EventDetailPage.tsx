import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft, Calendar, MapPin, Users, Coins, Globe, Building2,
  Handshake, Loader2, CheckCircle, Cpu, Leaf, HeartPulse,
  GraduationCap, Zap, Mail, TrendingUp, Star, Inbox,
} from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface EventDetail {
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
  organizer_email: string
  created_at: string
}

// ── Domain config ─────────────────────────────────────────────────────────────
const domainCfg: Record<string, { icon: React.ElementType; gradient: string; accent: string; ring: string; tag: string }> = {
  Technology:  { icon: Cpu,          gradient: 'from-blue-600/40 to-cyan-600/20',     accent: 'text-blue-400',    ring: 'ring-blue-500/40',    tag: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  Environment: { icon: Leaf,         gradient: 'from-emerald-600/40 to-green-600/20', accent: 'text-emerald-400', ring: 'ring-emerald-500/40', tag: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  Finance:     { icon: Coins,        gradient: 'from-orange-600/40 to-amber-600/20',  accent: 'text-orange-400',  ring: 'ring-orange-500/40',  tag: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  Healthcare:  { icon: HeartPulse,   gradient: 'from-rose-600/40 to-pink-600/20',     accent: 'text-rose-400',    ring: 'ring-rose-500/40',    tag: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  Education:   { icon: GraduationCap,gradient: 'from-cyan-600/40 to-sky-600/20',      accent: 'text-cyan-400',    ring: 'ring-cyan-500/40',    tag: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  'AI/ML':     { icon: Zap,          gradient: 'from-violet-600/40 to-purple-600/20', accent: 'text-violet-400',  ring: 'ring-violet-500/40',  tag: 'bg-violet-500/15 text-violet-400 border-violet-500/30' },
  default:     { icon: Globe,        gradient: 'from-indigo-600/40 to-blue-600/20',   accent: 'text-indigo-400',  ring: 'ring-indigo-500/40',  tag: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
}
function getDC(d: string) { return domainCfg[d] ?? domainCfg.default }

const statusMeta: Record<string, { label: string; cls: string }> = {
  active:  { label: 'Seeking Sponsors', cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  matched: { label: 'Matching in Progress', cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/30' },
  draft:   { label: 'Draft', cls: 'bg-slate-700/50 text-slate-400 border border-slate-600/40' },
  closed:  { label: 'Closed', cls: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
}

// Sponsorship tiers a sponsor can choose from
const tiers = [
  { name: 'Title Sponsor',  color: 'text-amber-400',   bg: 'bg-amber-500/10',   ring: 'ring-amber-500/30',  perks: ['Exclusive naming rights', 'Main stage backdrop branding', 'Keynote speaking slot (15 min)', 'Premium booth (6×6m)', 'All participant data', 'Social media takeover'] },
  { name: 'Gold Sponsor',   color: 'text-yellow-400',  bg: 'bg-yellow-500/10',  ring: 'ring-yellow-500/30', perks: ['Co-branded booth (5×5m)', '1 speaking slot (10 min)', 'Logo on all materials', 'Participant CV list', 'Social media mention'] },
  { name: 'Silver Sponsor', color: 'text-slate-300',   bg: 'bg-slate-500/10',   ring: 'ring-slate-500/30',  perks: ['Shared booth space', 'Logo on digital assets', 'Social media shoutout', 'Networking access'] },
  { name: 'Community',      color: 'text-blue-400',    bg: 'bg-blue-500/10',    ring: 'ring-blue-500/30',   perks: ['Logo on website', 'Certificate of appreciation', 'Social media mention'] },
]

export default function SponsorEventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTier, setSelectedTier] = useState<string | null>(null)
  const [expressing, setExpressing] = useState(false)
  const [expressed, setExpressed] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get(`/sponsors/events/${id}`)
      .then((r) => setEvent(r.data))
      .catch(() => {
        toast.error('Event not found')
        navigate('/sponsor')
      })
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleExpressInterest = async () => {
    if (!id) return
    setExpressing(true)
    try {
      const r = await api.post(`/sponsors/events/${id}/interest`, { tier: selectedTier })
      setExpressed(true)
      if (r.data?.already_applied) {
        toast.info('You have already applied to sponsor this event.')
      } else {
        toast.success('Application sent! The organizer can now see it on their dashboard.')
      }
    } catch {
      toast.error('Failed to submit application. Please try again.')
    } finally {
      setExpressing(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading event details…</p>
        </div>
      </div>
    )
  }

  if (!event) return null

  const dc = getDC(event.domain)
  const sm = statusMeta[event.status] ?? statusMeta.active
  const Icon = dc.icon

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

      {/* ── Hero banner ── */}
      <div className={`glass border ${dc.ring} rounded-2xl overflow-hidden mb-6 animate-fade-in-up`}>
        {/* Gradient header */}
        <div className={`bg-gradient-to-br ${dc.gradient} px-6 py-8 relative`}>
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-2xl bg-black/30 backdrop-blur ring-1 ${dc.ring} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-7 h-7 ${dc.accent}`} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${dc.tag}`}>{event.domain}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${sm.cls}`}>{sm.label}</span>
                </div>
                <h1 className="text-2xl font-black text-white leading-tight">{event.title}</h1>
                <p className="text-slate-300 text-sm mt-1">Organized by <span className="text-white font-medium">{event.organizer_name}</span></p>
              </div>
            </div>
            {event.match_count > 0 && (
              <div className="flex-shrink-0 text-center hidden sm:block">
                <div className={`text-2xl font-black ${dc.accent}`}>{event.match_count}</div>
                <div className="text-xs text-slate-400">sponsor matches</div>
              </div>
            )}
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

        {/* Description */}
        <div className="px-6 py-5 border-t border-white/5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">About This Event</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{event.description}</p>
        </div>
      </div>

      {/* ── Two column: Tiers + CTA ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* Sponsorship Tiers */}
        <div className="xl:col-span-3 animate-fade-in-up delay-100">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" />
            Choose a Sponsorship Tier
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tiers.map((tier) => {
              const isSelected = selectedTier === tier.name
              return (
                <button
                  key={tier.name}
                  onClick={() => setSelectedTier(isSelected ? null : tier.name)}
                  className={`text-left glass border rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 ${
                    isSelected
                      ? `${tier.ring} ring-2 shadow-xl bg-white/5`
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg ${tier.bg} ring-1 ${tier.ring} flex items-center justify-center`}>
                        <TrendingUp className={`w-4 h-4 ${tier.color}`} />
                      </div>
                      <span className={`text-sm font-bold ${tier.color}`}>{tier.name}</span>
                    </div>
                    {isSelected && (
                      <CheckCircle className={`w-4 h-4 ${tier.color}`} />
                    )}
                  </div>
                  <ul className="space-y-1">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-1.5 text-xs text-slate-400">
                        <CheckCircle className={`w-3 h-3 ${tier.color} flex-shrink-0 mt-0.5`} />
                        {perk}
                      </li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>
        </div>

        {/* CTA Panel */}
        <div className="xl:col-span-2 space-y-4 animate-fade-in-up delay-200">

          {/* Express Interest CTA */}
          <div className={`glass border ${dc.ring} rounded-2xl p-6`}>
            <div className="flex items-center gap-2 mb-3">
              <Handshake className={`w-5 h-5 ${dc.accent}`} />
              <h2 className="text-sm font-bold text-white">Sponsor This Event</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              Apply to sponsor <span className="text-white font-medium">{event.title}</span>.
              {selectedTier && <> You've selected the <span className="font-semibold text-white">{selectedTier}</span> tier.</>}
              {' '}The organizer will receive a notification and reach out to finalise details.
            </p>

            {expressed ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center">
                <CheckCircle className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-emerald-400">Application Submitted!</p>
                <p className="text-xs text-slate-400 mt-1">
                  The organizer can see your application. Check your inbox for proposals.
                </p>
              </div>
            ) : (
              <button
                onClick={handleExpressInterest}
                disabled={expressing}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-50 hover:shadow-xl ${
                  selectedTier
                    ? `bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white hover:shadow-blue-500/25`
                    : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/25'
                }`}
              >
                {expressing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                ) : (
                  <><Handshake className="w-4 h-4" /> Apply to Sponsor{selectedTier ? ` — ${selectedTier}` : ''}</>
                )}
              </button>
            )}
          </div>

          {/* Organizer card */}
          <div className="glass border border-white/10 rounded-2xl p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" /> Organizer
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 ring-1 ring-white/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{event.organizer_name}</p>
                {event.organizer_email && (
                  <a
                    href={`mailto:${event.organizer_email}`}
                    className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors mt-0.5"
                  >
                    <Mail className="w-3 h-3" />
                    {event.organizer_email}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="glass border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick Links</h3>
            <div className="space-y-2">
              <Link
                to="/sponsor/inbox"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition-colors"
              >
                <Inbox className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-slate-300">View My Inbox</span>
              </Link>
              <Link
                to="/sponsor"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition-colors"
              >
                <TrendingUp className="w-4 h-4 text-purple-400" />
                <span className="text-xs text-slate-300">Back to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
