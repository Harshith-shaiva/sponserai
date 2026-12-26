import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { FileText, CheckCircle, XCircle, Clock, Send, Loader2, Eye, ThumbsUp, ThumbsDown, FileDown } from 'lucide-react'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { exportProposalPdf } from '@/utils/exportProposalPdf'

interface Proposal {
  id: string
  match_id: string
  company_name: string
  event_title: string
  subject?: string
  content: string
  status: 'draft' | 'pending_approval' | 'sent' | 'responded' | 'rejected'
  response: 'accepted' | 'declined' | null
  created_at: string
}

const statusConfig: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  draft:            { icon: Clock,       color: 'text-slate-300 bg-slate-500/15 border border-slate-500/30',       label: 'Draft' },
  pending_approval: { icon: Clock,       color: 'text-amber-400 bg-amber-500/15 border border-amber-500/30',       label: 'Pending Approval' },
  sent:             { icon: Send,        color: 'text-blue-400 bg-blue-500/15 border border-blue-500/30',          label: 'Sent · awaiting reply' },
  responded:        { icon: CheckCircle, color: 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30', label: 'Responded' },
  rejected:         { icon: XCircle,     color: 'text-rose-400 bg-rose-500/15 border border-rose-500/30',          label: 'Rejected' },
}

const responseConfig = {
  accepted: { icon: ThumbsUp,   color: 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30', label: 'Sponsor accepted' },
  declined: { icon: ThumbsDown, color: 'text-rose-400 bg-rose-500/15 border border-rose-500/30',          label: 'Sponsor declined' },
}

function badge(p: Proposal) {
  if (p.status === 'responded' && p.response) return responseConfig[p.response]
  return statusConfig[p.status] ?? statusConfig.draft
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
      setSelectedProposal((cur) => (cur ? data.find((p: Proposal) => p.id === cur.id) ?? null : null))
    } catch {
      setProposals([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProposals()
    const t = setInterval(fetchProposals, 20000) // pick up sponsor responses
    return () => clearInterval(t)
  }, [])

  const approveProposal = async (proposalId: string) => {
    setApproving(proposalId)
    try {
      await api.post(`/agents/communication/approve/${proposalId}`)
      toast.success('Proposal approved and sent!')
      fetchProposals()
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
    } catch {
      toast.error('Failed to reject proposal')
    }
  }

  return (
    <div className="p-8 min-h-screen bg-slate-950">
      <h1 className="text-2xl font-bold text-white mb-1 animate-fade-in-down">Sponsorship Proposals</h1>
      <p className="text-sm text-slate-500 mb-6">Approve drafts, then track sponsor responses here</p>

      <div className="flex gap-6">
        {/* Proposal list */}
        <div className="flex-1">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-20 glass rounded-2xl animate-pulse" />)}
            </div>
          ) : proposals.length === 0 ? (
            <div className="glass border border-white/10 rounded-2xl p-16 text-center">
              <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">No proposals yet</p>
              <p className="text-slate-600 text-sm mt-1">Open an event and click "Generate Proposal" on a sponsor match</p>
            </div>
          ) : (
            <div className="space-y-3">
              {proposals.map((p) => {
                const config = badge(p)
                const StatusIcon = config.icon
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProposal(p)}
                    className={`glass border rounded-2xl p-5 cursor-pointer transition-all ${
                      selectedProposal?.id === p.id ? 'border-blue-500/60 ring-1 ring-blue-500/40' : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{p.company_name}</p>
                        <p className="text-sm text-slate-400 mt-0.5 truncate">For: {p.event_title}</p>
                        <p className="text-xs text-slate-600 mt-1">{formatDate(p.created_at)}</p>
                      </div>
                      <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${config.color}`}>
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
          <div className="w-96 flex-shrink-0 glass border border-white/10 rounded-2xl overflow-hidden flex flex-col self-start max-h-[80vh]">
            <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-white text-sm truncate">{selectedProposal.company_name}</p>
                <p className="text-xs text-slate-500 truncate">{selectedProposal.event_title}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={() =>
                    exportProposalPdf({
                      companyName: selectedProposal.company_name,
                      eventTitle: selectedProposal.event_title,
                      subject: selectedProposal.subject,
                      content: selectedProposal.content,
                      status: selectedProposal.status,
                      createdAt: selectedProposal.created_at,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-colors"
                  title="Export proposal as PDF"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  PDF
                </button>
                <button onClick={() => setSelectedProposal(null)} className="p-1">
                  <XCircle className="w-5 h-5 text-slate-500 hover:text-slate-300" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-4 h-4 text-slate-500" />
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Proposal Preview</span>
              </div>
              <pre className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                {selectedProposal.content}
              </pre>
            </div>

            {(selectedProposal.status === 'pending_approval' || selectedProposal.status === 'draft') && (
              <div className="p-4 border-t border-white/10 flex gap-3">
                <button
                  onClick={() => rejectProposal(selectedProposal.id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-rose-500/40 text-rose-400 py-2 rounded-xl text-sm font-medium hover:bg-rose-500/10 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  onClick={() => approveProposal(selectedProposal.id)}
                  disabled={approving === selectedProposal.id}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                >
                  {approving === selectedProposal.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Approve & Send
                </button>
              </div>
            )}

            {selectedProposal.status === 'sent' && (
              <div className="p-4 border-t border-white/10 flex items-center gap-2 text-sm text-blue-400">
                <Send className="w-4 h-4" />
                <span>Sent to sponsor — waiting for their response</span>
              </div>
            )}

            {selectedProposal.status === 'responded' && (
              <div
                className={`p-4 border-t border-white/10 flex items-center gap-2 text-sm ${
                  selectedProposal.response === 'declined' ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {selectedProposal.response === 'declined' ? <ThumbsDown className="w-4 h-4" /> : <ThumbsUp className="w-4 h-4" />}
                <span>
                  {selectedProposal.response === 'declined'
                    ? 'The sponsor declined this proposal'
                    : selectedProposal.response === 'accepted'
                      ? 'The sponsor accepted — a deal has been opened'
                      : 'The sponsor has responded'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
