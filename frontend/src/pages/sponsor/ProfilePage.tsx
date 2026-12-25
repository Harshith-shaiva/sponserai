import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Building2, Save, Loader2, Globe, Users, Coins, Tag, FileText } from 'lucide-react'
import api from '@/lib/api'

const DOMAINS = [
  'Technology', 'Healthcare', 'Education', 'Finance', 'Environment',
  'Sports', 'Arts & Culture', 'Social Impact', 'Gaming', 'AI/ML',
]

interface SponsorProfile {
  company_name: string
  industry: string
  target_audience: string
  sponsorship_budget: string
  preferred_domains: string[]
  website: string
  description: string
}

const domainColors: Record<string, { active: string; inactive: string }> = {
  Technology:     { active: 'bg-blue-600 text-white ring-blue-500/50',       inactive: 'bg-blue-500/10 text-blue-400 ring-blue-500/20 hover:ring-blue-500/40' },
  Healthcare:     { active: 'bg-rose-600 text-white ring-rose-500/50',        inactive: 'bg-rose-500/10 text-rose-400 ring-rose-500/20 hover:ring-rose-500/40' },
  Education:      { active: 'bg-cyan-600 text-white ring-cyan-500/50',        inactive: 'bg-cyan-500/10 text-cyan-400 ring-cyan-500/20 hover:ring-cyan-500/40' },
  Finance:        { active: 'bg-orange-600 text-white ring-orange-500/50',    inactive: 'bg-orange-500/10 text-orange-400 ring-orange-500/20 hover:ring-orange-500/40' },
  Environment:    { active: 'bg-emerald-600 text-white ring-emerald-500/50',  inactive: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20 hover:ring-emerald-500/40' },
  Sports:         { active: 'bg-green-600 text-white ring-green-500/50',      inactive: 'bg-green-500/10 text-green-400 ring-green-500/20 hover:ring-green-500/40' },
  'Arts & Culture':{ active: 'bg-pink-600 text-white ring-pink-500/50',       inactive: 'bg-pink-500/10 text-pink-400 ring-pink-500/20 hover:ring-pink-500/40' },
  'Social Impact':{ active: 'bg-purple-600 text-white ring-purple-500/50',    inactive: 'bg-purple-500/10 text-purple-400 ring-purple-500/20 hover:ring-purple-500/40' },
  Gaming:         { active: 'bg-violet-600 text-white ring-violet-500/50',    inactive: 'bg-violet-500/10 text-violet-400 ring-violet-500/20 hover:ring-violet-500/40' },
  'AI/ML':        { active: 'bg-indigo-600 text-white ring-indigo-500/50',    inactive: 'bg-indigo-500/10 text-indigo-400 ring-indigo-500/20 hover:ring-indigo-500/40' },
}

function inputCls(focused = false) {
  return `w-full bg-slate-900 border ${focused ? 'border-blue-500/50' : 'border-white/10'} rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/50 transition-all`
}

export default function SponsorProfilePage() {
  const [profile, setProfile] = useState<SponsorProfile>({
    company_name: '', industry: '', target_audience: '',
    sponsorship_budget: '', preferred_domains: [], website: '', description: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/sponsors/profile')
      .then((r) => setProfile(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const toggleDomain = (domain: string) => {
    setProfile((p) => ({
      ...p,
      preferred_domains: p.preferred_domains.includes(domain)
        ? p.preferred_domains.filter((d) => d !== domain)
        : [...p.preferred_domains, domain],
    }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/sponsors/profile', profile)
      toast.success('Profile updated successfully!')
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading your profile…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-950 text-white">

      {/* Header */}
      <div className="mb-8 animate-fade-in-down">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/15 rounded-xl ring-1 ring-purple-500/30 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Sponsor Profile</h1>
            <p className="text-slate-500 text-sm mt-0.5">Keep your profile updated for better AI-matched opportunities</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="max-w-3xl space-y-5">

        {/* ── Company info ── */}
        <div className="glass border border-white/10 rounded-2xl p-6 animate-fade-in-up">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5" /> Company Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Company Name *</label>
              <input
                required
                value={profile.company_name}
                onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                placeholder="e.g. Acme Corp"
                className={inputCls()}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Industry *</label>
              <input
                required
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                placeholder="e.g. Technology, FinTech, Healthcare"
                className={inputCls()}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3 h-3" /> Website
              </label>
              <input
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                placeholder="https://yourcompany.com"
                className={inputCls()}
              />
            </div>
          </div>
        </div>

        {/* ── Sponsorship preferences ── */}
        <div className="glass border border-white/10 rounded-2xl p-6 animate-fade-in-up delay-100">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Coins className="w-3.5 h-3.5" /> Sponsorship Preferences
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3 h-3" /> Target Audience
              </label>
              <input
                value={profile.target_audience}
                onChange={(e) => setProfile({ ...profile, target_audience: e.target.value })}
                placeholder="e.g. College students, developers, early-career professionals"
                className={inputCls()}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-3 h-3" /> Sponsorship Budget Range
              </label>
              <input
                value={profile.sponsorship_budget}
                onChange={(e) => setProfile({ ...profile, sponsorship_budget: e.target.value })}
                placeholder="e.g. $5,000 – $50,000 per event"
                className={inputCls()}
              />
            </div>
          </div>
        </div>

        {/* ── Preferred domains ── */}
        <div className="glass border border-white/10 rounded-2xl p-6 animate-fade-in-up delay-200">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Tag className="w-3.5 h-3.5" /> Preferred Event Domains
            <span className="text-slate-600 normal-case ml-1 font-normal">— select all that apply</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {DOMAINS.map((d) => {
              const c = domainColors[d] ?? { active: 'bg-slate-600 text-white', inactive: 'bg-slate-800 text-slate-400 hover:bg-slate-700' }
              const isActive = profile.preferred_domains.includes(d)
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDomain(d)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ring-1 transition-all duration-150 hover:scale-105 ${
                    isActive ? c.active : c.inactive
                  }`}
                >
                  {d}
                </button>
              )
            })}
          </div>
          {profile.preferred_domains.length > 0 && (
            <p className="text-xs text-slate-500 mt-3">
              Selected: <span className="text-slate-300">{profile.preferred_domains.join(', ')}</span>
            </p>
          )}
        </div>

        {/* ── Description ── */}
        <div className="glass border border-white/10 rounded-2xl p-6 animate-fade-in-up delay-300">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" /> Company Description
          </h2>
          <textarea
            value={profile.description}
            onChange={(e) => setProfile({ ...profile, description: e.target.value })}
            rows={4}
            placeholder="Describe your company, your sponsorship goals, and what makes a good event partnership for you. This helps our AI find the best-matched events."
            className={`${inputCls()} resize-none`}
          />
          <p className="text-xs text-slate-600 mt-2">
            A detailed description significantly improves AI match quality.
          </p>
        </div>

        {/* ── Save button ── */}
        <div className="animate-fade-in-up delay-400">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-semibold text-sm disabled:opacity-50 transition-all duration-200 hover:shadow-xl hover:shadow-purple-500/25"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}
