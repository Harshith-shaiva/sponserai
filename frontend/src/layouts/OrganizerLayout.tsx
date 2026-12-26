import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import {
  LayoutDashboard, Calendar, FileText, LogOut, Zap, Calculator, Search, Menu, X,
} from 'lucide-react'
import CopilotDrawer from '@/components/CopilotDrawer'

const navItems = [
  { to: '/organizer', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/organizer/events', icon: Calendar, label: 'My Events' },
  { to: '/organizer/proposals', icon: FileText, label: 'Proposals' },
  { to: '/tools', icon: Calculator, label: 'ROI & Tiers' },
]

export default function OrganizerLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <>
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white">SponsorAI</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Event Organizer</p>
        </div>
        <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <button
          onClick={() => window.dispatchEvent(new Event('sponsorai:open-palette'))}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 hover:border-cyan-500/40 text-xs text-slate-400 transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="flex-1 text-left">Quick jump…</span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-500">Ctrl+K</kbd>
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-semibold text-sm">
            {user?.full_name?.[0]?.toUpperCase() ?? 'O'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-rose-400 transition-colors w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 border-r border-white/10 flex-col flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-slate-900 border-r border-white/10 flex flex-col h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/90 backdrop-blur">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-white text-sm">SponsorAI · Organizer</span>
          <button
            onClick={() => window.dispatchEvent(new Event('sponsorai:open-palette'))}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        <main className="flex-1 overflow-auto bg-slate-950">
          <Outlet />
        </main>
      </div>

      <CopilotDrawer />
    </div>
  )
}
