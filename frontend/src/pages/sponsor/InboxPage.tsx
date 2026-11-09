import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Inbox, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Proposal {
  id: string
  event_title: string
  organizer_name: string
  event_domain: string
  event_date: string
  content: string
  status: string
  created_at: string
}

export default function InboxPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Proposal | null>(null)
  const [responding, setResponding] = useState<string | null>(null)

  const fetchProposals = async () => {
    try {
      const { data } = await api.get('/sponsors/proposals')
      setProposals(data)
    } catch {
      setProposals([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProposals() }, [])

  const respond = async (proposalId: string, accept: boolean) => {
    setResponding(proposalId)
    try {
      await api.post(`/sponsors/proposals/${proposalId}/respond`, { accepted: accept })
      toast.success(accept ? 'Proposal accepted!' : 'Proposal declined')
      fetchProposals()
      setSelected(null)
    } catch {
      toast.error('Failed to submit response')
    } finally {
      setResponding(null)
    }
  }

  const statusColors: Record<string, string> = {
    sent: 'text-blue-600 bg-blue-100',
    responded: 'text-green-600 bg-green-100',
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sponsorship Inbox</h1>

      <div className="flex gap-6">
        <div className="flex-1">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : proposals.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-16 text-center">
              <Inbox className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No proposals yet</p>
              <p className="text-gray-400 text-sm mt-1">When organizers send you proposals, they'll appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {proposals.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={`bg-white border rounded-xl p-5 cursor-pointer transition-all ${
                    selected?.id === p.id ? 'border-purple-500 ring-1 ring-purple-500' : 'border-gray-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{p.event_title}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{p.event_domain} · {formatDate(p.event_date)}</p>
                      <p className="text-xs text-gray-400 mt-1">From {p.organizer_name} · {formatDate(p.created_at)}</p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${statusColors[p.status] ?? 'text-gray-600 bg-gray-100'}`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div className="w-96 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900 text-sm">{selected.event_title}</p>
                <p className="text-xs text-gray-500">{selected.event_domain}</p>
              </div>
              <button onClick={() => setSelected(null)}>
                <XCircle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed font-sans">
                {selected.content}
              </pre>
            </div>
            {selected.status === 'sent' && (
              <div className="p-4 border-t border-gray-100 flex gap-3">
                <button
                  onClick={() => respond(selected.id, false)}
                  disabled={responding === selected.id}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-300 text-red-600 py-2 rounded-lg text-sm font-medium hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4" /> Decline
                </button>
                <button
                  onClick={() => respond(selected.id, true)}
                  disabled={responding === selected.id}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                >
                  {responding === selected.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Accept
                </button>
              </div>
            )}
            {selected.status === 'responded' && (
              <div className="p-4 border-t border-gray-100 flex items-center gap-2 text-sm text-green-600">
                <CheckCircle className="w-4 h-4" /> You've responded to this proposal
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
