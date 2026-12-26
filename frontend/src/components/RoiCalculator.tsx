import { useMemo, useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import {
  Calculator, FileDown, Copy, Check, Plus, Trash2, Sparkles, TrendingUp, Users, DollarSign,
} from 'lucide-react'
import { toast } from 'sonner'
import { exportTierDeckPdf } from '@/utils/exportProposalPdf'

interface Tier {
  id: string
  name: string
  price: number
  slots: number
  leadMultiplier: number
  perks: string[]
}

const initialTiers: Tier[] = [
  {
    id: 'title',
    name: 'Title Partner',
    price: 25000,
    slots: 1,
    leadMultiplier: 0.42,
    perks: [
      'Event co-branding ("Presented by Your Brand")',
      '20-minute mainstage keynote & opening remarks',
      'Prime 6m × 4m expo booth + dedicated recruiting table',
      'Full opt-in attendee resume book & VIP lounge access',
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum',
    price: 15000,
    slots: 2,
    leadMultiplier: 0.28,
    perks: [
      'Sponsored hackathon track & prize naming rights',
      '45-minute technical workshop slot',
      'Premium booth placement + digital signage',
      'Opt-in participant leads from sponsored track',
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    price: 8000,
    slots: 4,
    leadMultiplier: 0.18,
    perks: [
      'Logo on stage backdrop, website & swag kits',
      '10-minute lightning demo slot',
      'Standard expo booth with 2 mentor passes',
      'Social media spotlight campaign',
    ],
  },
  {
    id: 'silver',
    name: 'Silver',
    price: 3500,
    slots: 6,
    leadMultiplier: 0.10,
    perks: [
      'Logo placement on website & certificates',
      'Digital brochure / coupon distribution',
      '2 event passes & community shoutout',
    ],
  },
]

interface Props {
  defaultEventTitle?: string
  defaultAudience?: number
}

export default function RoiCalculator({
  defaultEventTitle = 'TechNova Hackathon 2026',
  defaultAudience = 800,
}: Props) {
  const [eventTitle, setEventTitle] = useState(defaultEventTitle)
  const [audienceSize, setAudienceSize] = useState(defaultAudience)
  const [eventDays, setEventDays] = useState(2)
  const [socialReachMultiplier, setSocialReachMultiplier] = useState(14)
  const [avgLeadValue, setAvgLeadValue] = useState(180)
  const [tiers, setTiers] = useState<Tier[]>(initialTiers)
  const [copied, setCopied] = useState(false)
  const [newPerk, setNewPerk] = useState<Record<string, string>>({})

  const computed = useMemo(() => {
    const totalImpressions = audienceSize * socialReachMultiplier
    const enriched = tiers.map((t) => {
      const projectedLeads = Math.max(10, Math.round(audienceSize * t.leadMultiplier))
      const cpl = t.price / projectedLeads
      const cpm = (t.price / Math.max(1, totalImpressions * (t.leadMultiplier + 0.3))) * 1000
      const pipelineValue = projectedLeads * avgLeadValue
      const roiPct = Math.round(((pipelineValue - t.price) / Math.max(1, t.price)) * 100)
      return {
        ...t,
        projectedLeads,
        cpl,
        cpm,
        pipelineValue,
        roiPct,
        tierRevenue: t.price * t.slots,
      }
    })
    const totalMaxRevenue = enriched.reduce((sum, t) => sum + t.tierRevenue, 0)
    const totalSlots = enriched.reduce((sum, t) => sum + t.slots, 0)
    return { enriched, totalImpressions, totalMaxRevenue, totalSlots }
  }, [tiers, audienceSize, socialReachMultiplier, avgLeadValue])

  const updateTier = (id: string, patch: Partial<Tier>) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }

  const addPerk = (id: string) => {
    const text = (newPerk[id] || '').trim()
    if (!text) return
    setTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, perks: [...t.perks, text] } : t))
    )
    setNewPerk((prev) => ({ ...prev, [id]: '' }))
  }

  const removePerk = (id: string, idx: number) => {
    setTiers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, perks: t.perks.filter((_, i) => i !== idx) } : t
      )
    )
  }

  const addCustomTier = () => {
    setTiers((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: 'Community Partner',
        price: 1500,
        slots: 5,
        leadMultiplier: 0.06,
        perks: ['Logo on event website', 'Thank-you mention during closing'],
      },
    ])
  }

  const removeTier = (id: string) => {
    if (tiers.length <= 1) return
    setTiers((prev) => prev.filter((t) => t.id !== id))
  }

  const copyMarkdown = async () => {
    const md = [
      `# ${eventTitle} — Sponsorship Prospectus`,
      `**Expected Audience:** ${audienceSize.toLocaleString()} attendees · **Duration:** ${eventDays} day(s) · **Total Projected Impressions:** ${computed.totalImpressions.toLocaleString()}`,
      '',
      ...computed.enriched.map((t) => [
        `## ${t.name} — $${t.price.toLocaleString()} (${t.slots} slot${t.slots === 1 ? '' : 's'})`,
        `Est. Leads: ~${t.projectedLeads} · Cost/Lead: $${t.cpl.toFixed(0)} · Est. ROI: ${t.roiPct}%`,
        ...t.perks.map((p) => `- ${p}`),
        '',
      ].join('\n')),
    ].join('\n')
    await navigator.clipboard.writeText(md)
    setCopied(true)
    toast.success('Sponsorship deck copied as Markdown!')
    setTimeout(() => setCopied(false), 2000)
  }

  const exportPdf = () => {
    exportTierDeckPdf({
      eventTitle,
      audienceSize,
      eventDays,
      tiers: computed.enriched.map((t) => ({
        name: t.name,
        price: t.price,
        slots: t.slots,
        perks: t.perks,
        projectedLeads: t.projectedLeads,
        estimatedRoiPct: t.roiPct,
      })),
    })
  }

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
            <Calculator className="w-3.5 h-3.5" /> Interactive Planning Suite
          </div>
          <h1 className="text-2xl font-black text-white">ROI Calculator & Tier Builder</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Model sponsor returns, customize packages, and export a print-ready PDF prospectus.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={copyMarkdown}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Markdown
          </button>
          <button
            onClick={exportPdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition-all"
          >
            <FileDown className="w-3.5 h-3.5" />
            Export PDF Deck
          </button>
        </div>
      </div>

      {/* Controls + KPI summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 glass border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Event Name</label>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="w-full bg-slate-950/70 border border-white/10 focus:border-cyan-400/50 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Event Duration (days)</label>
              <input
                type="number"
                min={1}
                max={14}
                value={eventDays}
                onChange={(e) => setEventDays(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-slate-950/70 border border-white/10 focus:border-cyan-400/50 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Attendees</span>
                <span className="text-cyan-400 font-bold">{audienceSize.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={100}
                max={5000}
                step={50}
                value={audienceSize}
                onChange={(e) => setAudienceSize(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Social Reach ×</span>
                <span className="text-purple-400 font-bold">{socialReachMultiplier}x</span>
              </div>
              <input
                type="range"
                min={4}
                max={40}
                step={2}
                value={socialReachMultiplier}
                onChange={(e) => setSocialReachMultiplier(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Avg Lead Value</span>
                <span className="text-emerald-400 font-bold">${avgLeadValue}</span>
              </div>
              <input
                type="range"
                min={50}
                max={600}
                step={10}
                value={avgLeadValue}
                onChange={(e) => setAvgLeadValue(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="glass border border-cyan-500/20 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Revenue Target</p>
              <p className="text-xl font-black text-white">${computed.totalMaxRevenue.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Est. Total Impressions</p>
              <p className="text-xl font-black text-white">{computed.totalImpressions.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Available Sponsor Slots</p>
              <p className="text-xl font-black text-white">{computed.totalSlots} across {tiers.length} tiers</p>
            </div>
          </div>
        </div>
      </div>

      {/* ROI Comparison Chart */}
      <div className="glass border border-white/10 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> Projected Pipeline Value vs. Package Price
          </h2>
          <span className="text-xs text-slate-500">Live Recharts model</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={computed.enriched} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(34,211,238,0.35)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(value: number, name: string) => [
                  `$${value.toLocaleString()}`,
                  name === 'price' ? 'Tier Price' : 'Est. Pipeline Value',
                ]}
              />
              <Bar dataKey="price" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pipelineValue" fill="#22d3ee" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Editable Tier Cards */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Customize Sponsorship Tiers</h2>
        <button
          onClick={addCustomTier}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add Tier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {computed.enriched.map((t) => (
          <div key={t.id} className="glass border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <input
                value={t.name}
                onChange={(e) => updateTier(t.id, { name: e.target.value })}
                className="bg-transparent text-lg font-bold text-white border-b border-transparent focus:border-cyan-400 outline-none flex-1 min-w-0"
              />
              {tiers.length > 1 && (
                <button
                  onClick={() => removeTier(t.id)}
                  className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                  title="Remove tier"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Price ($)</label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={t.price}
                  onChange={(e) => updateTier(t.id, { price: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full bg-slate-950/70 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400/50"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Slots</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={t.slots}
                  onChange={(e) => updateTier(t.id, { slots: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-full bg-slate-950/70 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400/50"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Est. ROI</label>
                <div className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border text-center ${
                  t.roiPct >= 0
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                }`}>
                  {t.roiPct}%
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400 pt-1 border-t border-white/5">
              <span>~<strong className="text-white">{t.projectedLeads}</strong> leads</span>
              <span>·</span>
              <span>CPL <strong className="text-cyan-300">${t.cpl.toFixed(0)}</strong></span>
              <span>·</span>
              <span>CPM <strong className="text-purple-300">${t.cpm.toFixed(2)}</strong></span>
              <span>·</span>
              <span>Rev <strong className="text-emerald-300">${t.tierRevenue.toLocaleString()}</strong></span>
            </div>

            <ul className="space-y-1.5">
              {t.perks.map((perk, idx) => (
                <li key={idx} className="flex items-start justify-between gap-2 text-xs text-slate-300 group">
                  <span className="flex-1">• {perk}</span>
                  <button
                    onClick={() => removePerk(t.id, idx)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex gap-2">
              <input
                value={newPerk[t.id] || ''}
                onChange={(e) => setNewPerk((prev) => ({ ...prev, [t.id]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPerk(t.id))}
                placeholder="Add a benefit…"
                className="flex-1 bg-slate-950/70 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 outline-none focus:border-cyan-400/50"
              />
              <button
                onClick={() => addPerk(t.id)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white font-medium"
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
