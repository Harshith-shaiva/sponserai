import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inbox, CheckCircle, TrendingUp, ArrowRight, Building2 } from 'lucide-react'
import api from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'

interface Stats {
  proposals_received: number
  proposals_accepted: number
  active_deals: number
}

export default function SponsorDashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/sponsor/summary')
      .then((r) => setStats(r.data))
      .catch(() => setStats({ proposals_received: 0, proposals_accepted: 0, active_deals: 0 }))
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Proposals Received', value: stats?.proposals_received ?? 0, icon: Inbox, color: 'text-blue-600 bg-blue-50' },
    { label: 'Proposals Accepted', value: stats?.proposals_accepted ?? 0, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
    { label: 'Active Deals', value: stats?.active_deals ?? 0, icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your sponsorship activity overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{card.label}</span>
              <div className={`w-9 h-9 rounded-lg ${card.color} flex items-center justify-center`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            {loading ? (
              <div className="h-8 bg-gray-100 rounded animate-pulse w-16" />
            ) : (
              <div className="text-3xl font-bold text-gray-900">{card.value}</div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/sponsor/inbox"
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <Inbox className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">View Proposals</p>
                <p className="text-xs text-gray-500">Review sponsorship requests</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400" />
          </Link>

          <Link
            to="/sponsor/profile"
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Update Profile</p>
                <p className="text-xs text-gray-500">Set your sponsorship preferences</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400" />
          </Link>
        </div>
      </div>
    </div>
  )
}
