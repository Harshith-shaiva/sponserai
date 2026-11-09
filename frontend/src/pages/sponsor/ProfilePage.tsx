import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Building2, Save, Loader2 } from 'lucide-react'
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

export default function SponsorProfilePage() {
  const [profile, setProfile] = useState<SponsorProfile>({
    company_name: '',
    industry: '',
    target_audience: '',
    sponsorship_budget: '',
    preferred_domains: [],
    website: '',
    description: '',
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
      <div className="p-8 flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Building2 className="w-6 h-6 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">Sponsor Profile</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-5 bg-white border border-gray-200 rounded-xl p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Company Name</label>
            <input
              required
              value={profile.company_name}
              onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Industry</label>
            <input
              required
              value={profile.industry}
              onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Website</label>
          <input
            type="url"
            value={profile.website}
            onChange={(e) => setProfile({ ...profile, website: e.target.value })}
            placeholder="https://yourcompany.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Audience</label>
          <input
            value={profile.target_audience}
            onChange={(e) => setProfile({ ...profile, target_audience: e.target.value })}
            placeholder="e.g., College students, developers, early-career professionals"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Sponsorship Budget Range</label>
          <input
            value={profile.sponsorship_budget}
            onChange={(e) => setProfile({ ...profile, sponsorship_budget: e.target.value })}
            placeholder="e.g., $5,000 - $50,000 per event"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferred Domains</label>
          <div className="flex flex-wrap gap-2">
            {DOMAINS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDomain(d)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  profile.preferred_domains.includes(d)
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Company Description</label>
          <textarea
            value={profile.description}
            onChange={(e) => setProfile({ ...profile, description: e.target.value })}
            rows={3}
            placeholder="Describe your company and what makes a good sponsorship match..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-2.5 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  )
}
