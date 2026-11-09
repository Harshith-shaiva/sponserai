import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Calendar, Search, ArrowRight } from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Event {
  id: string
  title: string
  domain: string
  date: string
  location: string
  audience_size: number
  status: string
  match_count: number
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  matched: 'bg-blue-100 text-blue-700',
  closed: 'bg-purple-100 text-purple-700',
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/events')
      .then((r) => setEvents(r.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.domain.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Events</h1>
        <Link
          to="/organizer/events/new"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Event
        </Link>
      </div>

      <div className="relative mb-5">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events..."
          className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-16 text-center">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No events found</p>
          <Link
            to="/organizer/events/new"
            className="inline-flex items-center gap-2 mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create your first event
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((event) => (
            <div
              key={event.id}
              className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between hover:shadow-sm transition-shadow"
            >
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${statusColors[event.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {event.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>{event.domain}</span>
                  <span>·</span>
                  <span>{formatDate(event.date)}</span>
                  <span>·</span>
                  <span>{event.location}</span>
                  <span>·</span>
                  <span>{event.audience_size.toLocaleString()} attendees</span>
                  {event.match_count > 0 && (
                    <>
                      <span>·</span>
                      <span className="text-blue-600 font-medium">{event.match_count} sponsor matches</span>
                    </>
                  )}
                </div>
              </div>
              <Link
                to={`/organizer/events/${event.id}`}
                className="flex items-center gap-1 text-sm text-blue-600 hover:underline ml-4 flex-shrink-0"
              >
                Manage <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
