import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Sparkles, X, Send, Loader2, Bot, User } from 'lucide-react'
import api from '@/lib/api'

interface Message {
  id: string
  role: 'assistant' | 'user'
  content: string
  source?: 'ai' | 'live_data'
}

const quickPrompts = [
  'Show my top sponsor matches',
  'Summarize my pending proposals',
  'What is my deal value and ROI strategy?',
  'Give me an overview of my events',
]

function renderFormatted(text: string) {
  return text.split('\n').map((line, idx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} className="text-cyan-300 not-italic">{part.slice(1, -1)}</em>
      }
      return <span key={i}>{part}</span>
    })
    return (
      <p key={idx} className={line.startsWith('- ') ? 'pl-3 text-slate-300' : 'text-slate-200'}>
        {parts}
      </p>
    )
  })
}

export default function CopilotDrawer() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      source: 'live_data',
      content: 'Hi! I’m your **SponsorAI Copilot**. I read your live events, matches, proposals, and deals. Ask me anything or pick a quick prompt below.',
    },
  ])
  const location = useLocation()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || loading) return
    setInput('')
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)
    try {
      const { data } = await api.post('/agents/copilot', {
        message: content,
        page_context: location.pathname,
      })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          source: data.source,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry — I could not reach the Copilot service right now. Please try again in a moment.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating launcher */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white px-4 py-3 rounded-full shadow-2xl shadow-cyan-500/30 hover:scale-105 transition-all"
          title="Open SponsorAI Copilot"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span className="text-sm font-semibold hidden sm:inline">AI Copilot</span>
        </button>
      )}

      {/* Slide-over drawer */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[min(410px,calc(100vw-2rem))] h-[560px] max-h-[82vh] flex flex-col glass border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl shadow-black/70 animate-fade-in-up">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-cyan-500/15 via-blue-600/15 to-violet-600/15 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">SponsorAI Copilot</p>
                <p className="text-[11px] text-cyan-300/80">Live workspace assistant</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/60">
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed space-y-1 ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-900/90 border border-white/10 rounded-bl-sm'
                  }`}
                >
                  {renderFormatted(m.content)}
                  {m.role === 'assistant' && m.source && (
                    <span className="inline-block mt-1 text-[9px] uppercase tracking-wider font-mono text-slate-500">
                      {m.source === 'ai' ? 'LLM + Live DB' : 'Live DB Engine'}
                    </span>
                  )}
                </div>
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-blue-300" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-cyan-300 pl-9">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Analyzing your workspace…
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 border-t border-white/5 bg-slate-950/80 flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/15 text-slate-300 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/30 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage()
            }}
            className="p-3 border-t border-white/10 bg-slate-900/80 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about matches, proposals, ROI…"
              className="flex-1 bg-slate-950/80 border border-white/10 focus:border-cyan-400/50 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 flex items-center justify-center text-white transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
