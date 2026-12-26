export interface ProposalPdfInput {
  companyName: string
  eventTitle: string
  subject?: string
  content: string
  status?: string
  createdAt?: string
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Opens a clean, print-ready Sponsorship Proposal deck and invokes browser Save-as-PDF / Print.
 * Zero extra PDF binary dependencies needed.
 */
export function exportProposalPdf(input: ProposalPdfInput) {
  const win = window.open('', '_blank', 'width=900,height=720')
  if (!win) {
    alert('Please allow pop-ups for this site to export the proposal PDF.')
    return
  }

  const dateLabel = input.createdAt
    ? new Date(input.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(input.eventTitle)} — ${escapeHtml(input.companyName)} Proposal</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 40px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      line-height: 1.65;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
      border: 1px solid #e2e8f0;
    }
    .header {
      background: linear-gradient(135deg, #050810 0%, #0f172a 55%, #1e3a8a 100%);
      color: #ffffff;
      padding: 36px 40px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #22d3ee;
      margin-bottom: 14px;
    }
    h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      line-height: 1.2;
      font-weight: 800;
    }
    .meta {
      font-size: 13px;
      color: #cbd5e1;
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      margin-top: 12px;
    }
    .content {
      padding: 36px 40px;
      white-space: pre-wrap;
      font-size: 14.5px;
      color: #1e293b;
    }
    .footer {
      padding: 20px 40px;
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #64748b;
    }
    .print-bar {
      max-width: 780px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      background: #2563eb;
      color: #fff;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; background: #fff; }
      .print-bar { display: none; }
      .sheet { box-shadow: none; border: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div class="brand">⚡ SponsorAI · Sponsorship Proposal</div>
      <h1>${escapeHtml(input.subject || `Sponsorship Proposal: ${input.eventTitle}`)}</h1>
      <div class="meta">
        <span><strong>Prepared for:</strong> ${escapeHtml(input.companyName)}</span>
        <span><strong>Event:</strong> ${escapeHtml(input.eventTitle)}</span>
        <span><strong>Date:</strong> ${escapeHtml(dateLabel)}</span>
      </div>
    </div>
    <div class="content">${escapeHtml(input.content)}</div>
    <div class="footer">
      <span>Generated via SponsorAI Multi-Agent Marketplace</span>
      <span>Status: ${escapeHtml((input.status || 'draft').replace(/_/g, ' '))}</span>
    </div>
  </div>
  <script>setTimeout(() => { window.print(); }, 250);</script>
</body>
</html>`

  win.document.open()
  win.document.write(html)
  win.document.close()
}

export interface TierDeckInput {
  eventTitle: string
  audienceSize: number
  eventDays: number
  tiers: {
    name: string
    price: number
    slots: number
    perks: string[]
    projectedLeads: number
    estimatedRoiPct: number
  }[]
}

export function exportTierDeckPdf(input: TierDeckInput) {
  const win = window.open('', '_blank', 'width=980,height=760')
  if (!win) {
    alert('Please allow pop-ups for this site to export the sponsorship deck PDF.')
    return
  }

  const tierCards = input.tiers
    .map(
      (t) => `
      <div class="tier">
        <div class="tier-top">
          <h3>${escapeHtml(t.name)}</h3>
          <div class="price">$${t.price.toLocaleString()}</div>
        </div>
        <div class="tier-meta">${t.slots} slot${t.slots === 1 ? '' : 's'} · ~${t.projectedLeads.toLocaleString()} leads · ${t.estimatedRoiPct}% est. ROI</div>
        <ul>${t.perks.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      </div>`
    )
    .join('')

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(input.eventTitle)} — Sponsorship Deck</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 36px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; color: #0f172a; background: #f8fafc; }
    .print-bar { max-width: 860px; margin: 0 auto 14px; text-align: right; }
    .btn { background: #2563eb; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 600; cursor: pointer; }
    .sheet { max-width: 860px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; }
    .hero { background: linear-gradient(135deg, #050810, #0f172a 55%, #164e63); color: #fff; padding: 36px 40px; }
    .tag { color: #22d3ee; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
    h1 { margin: 8px 0 6px; font-size: 30px; }
    .sub { color: #cbd5e1; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; padding: 32px 40px; }
    .tier { border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; page-break-inside: avoid; }
    .tier-top { display: flex; justify-content: space-between; align-items: baseline; }
    .tier h3 { margin: 0; font-size: 18px; color: #0f172a; }
    .price { font-size: 20px; font-weight: 800; color: #2563eb; }
    .tier-meta { font-size: 12px; color: #475569; margin: 6px 0 12px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; color: #334155; }
    li { margin-bottom: 5px; }
    .footer { padding: 18px 40px; font-size: 12px; color: #64748b; background: #f1f5f9; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; background: #fff; } .print-bar { display: none; } .sheet { border: none; border-radius: 0; } }
  </style>
</head>
<body>
  <div class="print-bar"><button class="btn" onclick="window.print()">Print / Save as PDF</button></div>
  <div class="sheet">
    <div class="hero">
      <div class="tag">⚡ SponsorAI · Sponsorship Prospectus</div>
      <h1>${escapeHtml(input.eventTitle)}</h1>
      <div class="sub">${input.audienceSize.toLocaleString()} expected attendees · ${input.eventDays}-day event · Custom sponsorship tiers</div>
    </div>
    <div class="grid">${tierCards}</div>
    <div class="footer">
      <span>Prepared with SponsorAI ROI &amp; Tier Builder</span>
      <span>${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
    </div>
  </div>
  <script>setTimeout(() => { window.print(); }, 250);</script>
</body>
</html>`

  win.document.open()
  win.document.write(html)
  win.document.close()
}
