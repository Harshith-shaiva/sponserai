import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Calculator, Calendar, LayoutDashboard, FileText, Inbox,
  User, Activity, ScrollText, Users, Zap, ArrowRight, PlusCircle, LogIn,
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

interface CommandItem {
  id: string
  label: string
  hint: string
  group: string
  icon: React.ElementType
  to: string
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { user } = useAuthStore()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    const onOpenCustom = () => setOpen(true)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('sponsorai:open-palette', onOpenCustom)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('sponsorai:open-palette', onOpenCustom)
    }
  }, [])

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      { id: 'home', label: 'Home & Live Events Explorer', hint: '/', group: 'General', icon: Zap, to: '/' },
      { id: 'tools', label: 'ROI Calculator & Tier Builder', hint: '/tools', group: 'Tools', icon: Calculator, to: '/tools' },
    ]
    if (!user) {
      list.push(
        { id: 'login', label: 'Sign in', hint: '/login', group: 'Account', icon: LogIn, to: '/login' },
        { id: 'register', label: 'Create account', hint: '/register', group: 'Account', icon: PlusCircle, to: '/register' },
      )
    }
    if (user?.role === 'organizer' || user?.role === 'admin') {
      list.push(
        { id: 'org-dash', label: 'Organizer Dashboard', hint: '/organizer', group: 'Organizer', icon: LayoutDashboard, to: '/organizer' },
        { id: 'org-events', label: 'My Events', hint: '/organizer/events', group: 'Organizer', icon: Calendar, to: '/organizer/events' },
        { id: 'org-new', label: 'Create New Event', hint: '/organizer/events/new', group: 'Organizer', icon: PlusCircle, to: '/organizer/events/new' },
        { id: 'org-prop', label: 'Sponsorship Proposals', hint: '/organizer/proposals', group: 'Organizer', icon: FileText, to: '/organizer/proposals' },
      )
    }
    if (user?.role === 'sponsor' || user?.role === 'admin') {
      list.push(
        { id: 'sp-dash', label: 'Sponsor Dashboard', hint: '/sponsor', group: 'Sponsor', icon: LayoutDashboard, to: '/sponsor' },
        { id: 'sp-inbox', label: 'Sponsor Inbox', hint: '/sponsor/inbox', group: 'Sponsor', icon: Inbox, to: '/sponsor/inbox' },
        { id: 'sp-profile', label: 'Sponsor Profile', hint: '/sponsor/profile', group: 'Sponsor', icon: User, to: '/sponsor/profile' },
      )
    }
    if (user?.role === 'admin') {
      list.push(
        { id: 'adm-dash', label: 'Admin Dashboard', hint: '/admin', group: 'Admin', icon: LayoutDashboard, to: '/admin' },
        { id: 'adm-obs', label: 'AI Observability', hint: '/admin/observability', group: 'Admin', icon: Activity, to: '/admin/observability' },
        { id: 'adm-audit', label: 'Audit Log', hint: '/admin/audit', group: 'Admin', icon: ScrollText, to: '/admin/audit' },
        { id: 'adm-users', label: 'Manage Users', hint: '/admin/users', group: 'Admin', icon: Users, to: '/admin/users' },
      )
    }
    return list
  }, [user])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q) ||
        it.hint.toLowerCase().includes(q)
    )
  }, [items, query])

  if (!open) return null

  const go = (to: string) => {
    setOpen(false)
    setQuery('')
    navigate(to)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl glass border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl shadow-cyan-950/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to pages, ROI calculator, create event…"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
          />
          <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-400 border border-white/10">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">No matching commands found.</p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.to)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-cyan-500/10 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center group-hover:border-cyan-400/40">
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.label}</p>
                    <p className="text-[11px] text-slate-500">{item.group} · {item.hint}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                </button>
              )
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-white/10 bg-black/20 flex items-center justify-between text-[11px] text-slate-500">
          <span>SponsorAI Quick Launcher</span>
          <span>Press <kbd className="font-mono text-slate-300">Ctrl+K</kbd> anytime</span>
        </div>
      </div>
    </div>
  )
}
