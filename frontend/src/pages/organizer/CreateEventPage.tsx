import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CalendarDays, MapPin, Users, DollarSign, Tag, FileText } from 'lucide-react'
import api from '@/lib/api'

const DOMAINS = [
  'Technology', 'Healthcare', 'Education', 'Finance', 'Environment',
  'Sports', 'Arts & Culture', 'Social Impact', 'Gaming', 'AI/ML',
]

export default function CreateEventPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    domain: 'Technology',
    audience_size: '',
    budget_range: '',
    date: '',
    location: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate audience_size before sending
    const audienceNum = parseInt(form.audience_size, 10)
    if (isNaN(audienceNum) || audienceNum < 1) {
      toast.error('Please enter a valid audience size (must be a number greater than 0).')
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/events', {
        ...form,
        audience_size: audienceNum,
      })
      toast.success('Event created successfully!')
      navigate(`/organizer/events/${data.id}`)
    } catch (err: any) {
      // Show the actual backend error message if available
      const detail = err?.response?.data?.detail
      if (Array.isArray(detail)) {
        // Pydantic validation errors come as an array
        toast.error(detail.map((d: any) => d.msg).join(', '))
      } else if (typeof detail === 'string') {
        toast.error(detail)
      } else {
        toast.error('Failed to create event. Please check all fields and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full bg-slate-800/60 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all'

  const labelClass = 'block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5'

  return (
    <div className="p-8 max-w-2xl min-h-screen bg-slate-950">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-200 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <h1 className="text-2xl font-bold text-white mb-1">Create New Event</h1>
      <p className="text-slate-500 text-sm mb-8">Fill in the details — our AI agents will find the best sponsors for you.</p>

      <form onSubmit={handleSubmit} className="space-y-5 glass border border-white/10 rounded-2xl p-6">

        {/* Title */}
        <div>
          <label className={labelClass}>
            <FileText className="w-3 h-3 inline mr-1.5" />Event Title
          </label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., TechHack 2025 — AI Hackathon"
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div>
          <label className={labelClass}>
            <FileText className="w-3 h-3 inline mr-1.5" />Description
          </label>
          <textarea
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            placeholder="Describe your event, target audience, goals..."
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Domain */}
        <div>
          <label className={labelClass}>
            <Tag className="w-3 h-3 inline mr-1.5" />Domain
          </label>
          <select
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
            className={`${inputClass} cursor-pointer`}
          >
            {DOMAINS.map((d) => (
              <option key={d} value={d} className="bg-slate-800">{d}</option>
            ))}
          </select>
        </div>

        {/* Audience + Budget */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              <Users className="w-3 h-3 inline mr-1.5" />Expected Audience Size
            </label>
            <input
              required
              type="number"
              min="1"
              value={form.audience_size}
              onChange={(e) => setForm({ ...form, audience_size: e.target.value })}
              placeholder="500"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              <DollarSign className="w-3 h-3 inline mr-1.5" />Budget Range
            </label>
            <input
              required
              value={form.budget_range}
              onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
              placeholder="e.g., $5,000 - $20,000"
              className={inputClass}
            />
          </div>
        </div>

        {/* Date + Location */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              <CalendarDays className="w-3 h-3 inline mr-1.5" />Event Date
            </label>
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={`${inputClass} [color-scheme:dark]`}
            />
          </div>
          <div>
            <label className={labelClass}>
              <MapPin className="w-3 h-3 inline mr-1.5" />Location
            </label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Bangalore, India"
              className={inputClass}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 border border-white/10 hover:border-white/20 text-slate-400 hover:text-white py-2.5 rounded-xl font-medium transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl font-semibold disabled:opacity-50 transition-all hover:shadow-lg hover:shadow-blue-500/25"
          >
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  )
}
