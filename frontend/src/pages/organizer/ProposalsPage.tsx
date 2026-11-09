import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { FileText, CheckCircle, XCircle, Clock, Send, Loader2, Eye } from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface Proposal {
  id: string
  match_id: string
  company_name: string
  event_title: string
  content: string
  status: 'draft' | 'pending_approval' | 'sent' | 'responded'
  created_at: string
}

const statusConfig = {
  draft: { icon: Clock, color: 'text-gray-600 bg-gray-100', label: 'Draft' },
  pending_approval: { icon: Clock, color: 'text-yellow-600 bg-yellow-100', label: 'Pending Approval' },
  sent: { icon: Send, color: 'text-blue-600 bg-blue-100', label: 'Sent' },
  responded: { icon: CheckCircle, color: 'text-green-600 bg-green-100', label: 'Responded' },
}

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null)
  const [approving, setApproving] = useState<string | null>(null)

  const fetchProposals = async () => {
    try {
      const { data } = await api.get('/agents/communication/proposals')
      setProposals(data)
    } catch {
      setProposals([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProposals() }, [])

  const approveProposal = async (proposalId: string) => {
    setApproving(proposalId)
    try {
      await api.post(`/agents/communication/approve/${proposalId}`)
      toast.success('Proposal approved and sent!')
      fetchProposals()
      setSelectedProposal(null)
    } catch {
      toast.error('Failed to approve proposal')
    } finally {
      setApproving(null)
    }
  }

  const rejectProposal = async (proposalId: string) => {
    try {
      await api.post(`/agents/communication/reject/${proposalId}`)
      toast.success('Proposal rejected')
      fetchProposals()
      setSelectedProposal(null)
    } catch {
      toast.error('Failed to reject proposal')
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sponsorship Proposals</h1>

      <div className="flex gap-6">
        {/* Proposal list */}
        <div className="flex-1">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : proposals.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-16 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No proposals yet</p>
              <p className="text-gray-400 text-sm mt-1">Run matchmaking on an event and generate proposals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {proposals.map((p) => {
                const config = statusConfig[p.status]
                const StatusIcon = config.icon
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProposal(p)}
                    className={`bg-white border rounded-xl p-5 cursor-pointer transition-all ${
                      selectedProposal?.id === p.id
                        ? 'border-blue-500 ring-1 ring-blue-500'
                        : 'border-gray-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{p.company_name}</p>
                        <p className="text-sm text-gray-500 mt-0.5">For: {p.event_title}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(p.created_at)}</p>
                      </div>
                      <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${config.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {config.label}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Preview panel */}
        {selectedProposal && (
          <div className="w-96 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900 text-sm">{selectedProposal.company_name}</p>
                <p className="text-xs text-gray-500">{selectedProposal.event_title}</p>
              </div>
              <button onClick={() => setSelectedProposal(null)}>
                <XCircle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Proposal Preview</span>
              </div>
              <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed font-sans">
                {selectedProposal.content}
              </pre>
            </div>

            {selectedProposal.status === 'pending_approval' && (
              <div className="p-4 border-t border-gray-100 flex gap-3">
                <button
                  onClick={() => rejectProposal(selectedProposal.id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-300 text-red-600 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  onClick={() => approveProposal(selectedProposal.id)}
                  disabled={approving === selectedProposal.id}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {approving === selectedProposal.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Approve & Send
                </button>
              </div>
            )}

            {selectedProposal.status === 'sent' && (
              <div className="p-4 border-t border-gray-100">
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <Send className="w-4 h-4" />
                  <span>Proposal has been sent to sponsor</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
