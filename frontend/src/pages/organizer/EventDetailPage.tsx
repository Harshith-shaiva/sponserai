import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft, Brain, Users, MessageSquare, Loader2, CheckCircle,
  AlertCircle, Building2, Globe, Star
} from 'lucide-react'
import api from '@/lib/api'
import { formatDate, getScoreColor, getScoreLabel } from '@/lib/utils'

interface Event {
  id: string
  title: string
  domain: string
  description: string
  date: string
  location: string
  audience_size: number
  budget_range: string
  status: string
}

interface Match {
  id: string
  sponsor_id: string
  company_name: string
  industry: string
  website: string
  compatibility_score: number
  rationale: string
  status: string
}

type AgentStatus = 'idle' | 'running' | 'done' | 'error'

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [loadingEvent, setLoadingEvent] = useState(true)
  const [discoveryStatus, setDiscoveryStatus] = useState<AgentStatus>('idle')
  const [matchingStatus, setMatchingStatus] = useState<AgentStatus>('idle')
  const [generatingProposal, setGeneratingProposal] = useState<string | null>(null)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const [evRes, matchRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/events/${id}/matches`),
        ])
        setEvent(evRes.data)
        setMatches(matchRes.data)
      } catch {
        toast.error('Failed to load event')
        navigate('/organizer/events')
      } finally {
        setLoadingEvent(false)
      }
    }
    fetchEvent()
  }, [id, navigate])

  const runDiscovery = async () => {
    setDiscoveryStatus('running')
    try {
      await api.post('/agents/discovery', { event_id: id })
      toast.success('Discovery complete! Sponsors found.')
      setDiscoveryStatus('done')
    } catch {
      toast.error('Discovery failed. Please try again.')
      setDiscoveryStatus('error')
    }
  }

  const runMatchmaking = async () => {
    setMatchingStatus('running')
    try {
      const { data } = await api.post('/agents/matchmaking', { event_id: id })
      const matchList = Array.isArray(data) ? data : data.matches ?? []
      setMatches(matchList)
      toast.success(`Matchmaking complete! ${matchList.length} sponsors ranked.`)
      setMatchingStatus('done')
    } catch {
      toast.error('Matchmaking failed. Please try again.')
      setMatchingStatus('error')
    }
  }

  const generateProposal = async (matchId: string) => {
    setGeneratingProposal(matchId)
    try {
      await api.post('/agents/communication/generate', { match_id: matchId })
      toast.success('Proposal draft generated! Check the Proposals tab.')
    } catch {
      toast.error('Failed to generate proposal.')
    } finally {
      setGeneratingProposal(null)
    }
  }

  if (loadingEvent) {
    return (
      <div className="p-8 flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!event) return null

  return (
    <div className="p-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </button>

      {/* Event header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>{event.domain}</span>
              <span>·</span>
              <span>{formatDate(event.date)}</span>
              <span>·</span>
              <span>{event.location}</span>
              <span>·</span>
              <span>{event.audience_size.toLocaleString()} attendees</span>
              <span>·</span>
              <span>Budget: {event.budget_range}</span>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 font-medium capitalize">
            {event.status}
          </span>
        </div>
        <p className="text-gray-600 mt-4 text-sm leading-relaxed">{event.description}</p>
      </div>

      {/* AI Agent Pipeline */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">AI Agent Pipeline</h2>
        <div className="flex items-center gap-4">
          {/* Step 1: Discovery */}
          <div className="flex-1 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-900">Step 1: Discovery</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">Find potential sponsors using Groq llama3-70b</p>
            <button
              onClick={runDiscovery}
              disabled={discoveryStatus === 'running'}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {discoveryStatus === 'running' ? (
                <><Loader2 className="w-3 h-3 animate-spin" /> Running...</>
              ) : discoveryStatus === 'done' ? (
                <><CheckCircle className="w-3 h-3" /> Done</>
              ) : discoveryStatus === 'error' ? (
                <><AlertCircle className="w-3 h-3" /> Retry</>
              ) : (
                'Run Discovery'
              )}
            </button>
          </div>

          <div className="text-gray-300 text-xl">→</div>

          {/* Step 2: Matchmaking */}
          <div className="flex-1 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-900">Step 2: Matchmaking</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">Score compatibility using ChromaDB + Groq mixtral</p>
            <button
              onClick={runMatchmaking}
              disabled={matchingStatus === 'running' || discoveryStatus === 'idle'}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {matchingStatus === 'running' ? (
                <><Loader2 className="w-3 h-3 animate-spin" /> Scoring...</>
              ) : matchingStatus === 'done' ? (
                <><CheckCircle className="w-3 h-3" /> Done</>
              ) : (
                'Run Matchmaking'
              )}
            </button>
          </div>

          <div className="text-gray-300 text-xl">→</div>

          {/* Step 3: Proposals */}
          <div className="flex-1 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-900">Step 3: Proposals</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">Generate AI proposals for selected sponsors</p>
            <p className="text-xs text-gray-400">Select a sponsor below to generate a proposal</p>
          </div>
        </div>
      </div>

      {/* Matches */}
      {matches.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">
              Sponsor Matches ({matches.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {matches.map((match) => (
              <div key={match.id} className="p-5 flex items-center justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-medium text-gray-900">{match.company_name}</span>
                      <span className="text-xs text-gray-500">{match.industry}</span>
                      {match.website && (
                        <a
                          href={match.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 flex items-center gap-0.5 hover:underline"
                        >
                          <Globe className="w-3 h-3" /> Website
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed max-w-lg">{match.rationale}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                  <div className="text-center">
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(match.compatibility_score)}`}>
                      <Star className="w-3 h-3" />
                      {match.compatibility_score}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{getScoreLabel(match.compatibility_score)}</p>
                  </div>
                  <button
                    onClick={() => generateProposal(match.id)}
                    disabled={generatingProposal === match.id}
                    className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {generatingProposal === match.id ? (
                      <><Loader2 className="w-3 h-3 animate-spin" /> Generating...</>
                    ) : (
                      <><MessageSquare className="w-3 h-3" /> Generate Proposal</>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
