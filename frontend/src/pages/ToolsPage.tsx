import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Zap, Search } from 'lucide-react'
import RoiCalculator from '@/components/RoiCalculator'
import { useAuthStore } from '@/stores/authStore'

export default function ToolsPage() {
  const [params] = useSearchParams()
  const { user } = useAuthStore()
  const eventTitle = params.get('event') || 'TechNova Hackathon 2026'
  const audienceParam = Number(params.get('audience') || 0)
  const audience = audienceParam >= 50 ? audienceParam : 800

  const backTo = user
    ? user.role === 'organizer'
      ? '/organizer'
      : user.role === 'sponsor'
      ? '/sponsor'
      : '/admin'
    : '/'

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 px-6 lg:px-12 py-4 sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Link>
            <div className="h-5 w-px bg-white/10" />
            <Link to="/" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">SponsorAI</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.dispatchEvent(new Event('sponsorai:open-palette'))}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-400 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              Quick jump
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-slate-500">Ctrl+K</kbd>
            </button>
            {!user && (
              <Link
                to="/register"
                className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <RoiCalculator defaultEventTitle={eventTitle} defaultAudience={audience} />
      </main>
    </div>
  )
}
