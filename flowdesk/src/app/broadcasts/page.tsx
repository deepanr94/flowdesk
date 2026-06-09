'use client'
import { useState, useEffect } from 'react'
import { clsx } from 'clsx'
import { Plus, Sparkles, Send, Clock, BarChart2, X, RefreshCw, CheckCircle, Calendar } from 'lucide-react'

const STATUS_CFG: any = { draft: { color: '#6b7280', label: 'Draft' }, scheduled: { color: '#3b82f6', label: 'Scheduled' }, sending: { color: '#f59e0b', label: 'Sending' }, sent: { color: '#00e87a', label: 'Sent' }, failed: { color: '#ef4444', label: 'Failed' } }

export default function BroadcastsPage() {
  const [broadcasts, setBroadcasts] = useState<any[]>([])
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', channel: 'whatsapp', message: '', audience: 'all', tags: '', scheduledAt: '' })
  const [aiParams, setAiParams] = useState({ topic: '', audience: '', cta: '', tone: 'warm, inspiring' })
  const [generating, setGenerating] = useState(false)
  const [sending, setSending] = useState<string | null>(null)
  const [selected, setSelected] = useState<any>(null)

  useEffect(() => { fetch('/api/broadcasts').then(r => r.json()).then(setBroadcasts) }, [])

  async function generateAI() {
    if (!aiParams.topic || !aiParams.audience || !aiParams.cta) return
    setGenerating(true)
    const res = await fetch('/api/broadcasts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_generate', ...aiParams, channel: form.channel }) })
    const d = await res.json()
    setForm(p => ({ ...p, message: d.message }))
    setGenerating(false)
  }

  async function createBroadcast() {
    const res = await fetch('/api/broadcasts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create', broadcast: { name: form.name, channel: form.channel, message: form.message, audience: { type: form.audience as any, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : undefined, totalContacts: form.audience === 'all' ? 890 : 234 }, aiGenerated: !!aiParams.topic } }) })
    const bc = await res.json()
    setBroadcasts(prev => [bc, ...prev])
    setCreating(false)
    setForm({ name: '', channel: 'whatsapp', message: '', audience: 'all', tags: '', scheduledAt: '' })
    setAiParams({ topic: '', audience: '', cta: '', tone: 'warm, inspiring' })
  }

  async function sendBroadcast(id: string) {
    setSending(id)
    const res = await fetch('/api/broadcasts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'send', id }) })
    const updated = await res.json()
    setBroadcasts(prev => prev.map(b => b.id === updated.id ? updated : b))
    setSending(null)
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-display font-bold text-white">Broadcasts</h1>
          <p className="text-xs text-gray-500 mt-0.5">Send messages to your entire audience or segments</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary text-xs"><Plus size={13} />New Broadcast</button>
      </div>

      {/* Broadcast list */}
      <div className="space-y-3">
        {broadcasts.map(bc => {
          const sc = STATUS_CFG[bc.status] || STATUS_CFG.draft
          const openRate = bc.stats?.sent > 0 ? Math.round((bc.stats.read / bc.stats.sent) * 100) : 0
          const clickRate = bc.stats?.sent > 0 ? Math.round((bc.stats.clicked / bc.stats.sent) * 100) : 0
          return (
            <div key={bc.id} className="card card-hover p-5 animate-fade-up">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-gray-100">{bc.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-mono" style={{ background: `${sc.color}15`, color: sc.color, border: `1px solid ${sc.color}30` }}>{sc.label}</span>
                    {bc.aiGenerated && <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--brand-dim)] text-[var(--brand)] border border-[var(--brand-border)]">✨ AI</span>}
                    <span className="text-[11px] text-gray-600 ml-auto capitalize">📺 {bc.channel} · {bc.audience?.totalContacts?.toLocaleString()} contacts</span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{bc.message}</p>
                  {bc.status === 'sent' && (
                    <div className="grid grid-cols-5 gap-4">
                      {[{ label: 'Sent', val: bc.stats.sent?.toLocaleString(), color: '#fff' }, { label: 'Delivered', val: bc.stats.delivered?.toLocaleString(), color: '#3b82f6' }, { label: 'Read', val: `${openRate}%`, color: '#00e87a' }, { label: 'Clicked', val: `${clickRate}%`, color: '#f59e0b' }, { label: 'Failed', val: bc.stats.failed?.toLocaleString(), color: '#ef4444' }].map(({ label, val, color }) => (
                        <div key={label} className="text-center bg-gray-900/60 rounded-lg py-2">
                          <div className="text-sm font-bold" style={{ color }}>{val}</div>
                          <div className="text-[10px] text-gray-600">{label}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {bc.status === 'scheduled' && bc.scheduledAt && (
                    <div className="flex items-center gap-2 text-xs text-blue-400">
                      <Calendar size={11} />Scheduled for {new Date(bc.scheduledAt).toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {bc.status === 'draft' && (
                    <button onClick={() => sendBroadcast(bc.id)} disabled={sending === bc.id} className="btn-primary text-xs py-2 px-4">
                      {sending === bc.id ? <><RefreshCw size={11} className="spin" />Sending...</> : <><Send size={11} />Send Now</>}
                    </button>
                  )}
                  {bc.status === 'sent' && <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle size={11} />Sent</span>}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create modal */}
      {creating && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="card w-full max-w-2xl p-6 animate-fade-up my-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-display font-bold text-white">New Broadcast</h2>
              <button onClick={() => setCreating(false)} className="btn-ghost p-1"><X size={15} /></button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Broadcast Name</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg" placeholder="Money Yoga Launch — Week 2" />
              </div>
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Channel</label>
                <select value={form.channel} onChange={e => setForm(p => ({ ...p, channel: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  <option value="whatsapp">📱 WhatsApp</option>
                  <option value="instagram">📸 Instagram</option>
                  <option value="facebook">👥 Facebook</option>
                </select>
              </div>
            </div>

            {/* AI Generator */}
            <div className="card p-4 mb-4" style={{ background: 'rgba(0,232,122,0.03)', borderColor: 'rgba(0,232,122,0.15)' }}>
              <div className="flex items-center gap-2 mb-3"><Sparkles size={12} className="text-[var(--brand)]" /><span className="text-xs font-semibold text-gray-300">AI Message Generator</span></div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <input value={aiParams.topic} onChange={e => setAiParams(p => ({ ...p, topic: e.target.value }))} className="text-xs p-2 rounded-lg" placeholder="Topic / Program" />
                <input value={aiParams.audience} onChange={e => setAiParams(p => ({ ...p, audience: e.target.value }))} className="text-xs p-2 rounded-lg" placeholder="Target audience" />
                <input value={aiParams.cta} onChange={e => setAiParams(p => ({ ...p, cta: e.target.value }))} className="text-xs p-2 rounded-lg" placeholder="Call to action" />
              </div>
              <button onClick={generateAI} disabled={generating || !aiParams.topic || !aiParams.audience || !aiParams.cta} className="btn-primary text-xs py-2 px-4">
                {generating ? <><RefreshCw size={11} className="spin" />Generating...</> : <><Sparkles size={11} />Generate with Claude AI</>}
              </button>
            </div>

            <div className="mb-4">
              <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Message</label>
              <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} className="w-full text-xs p-3 rounded-lg h-32 resize-none leading-relaxed" placeholder="Type your broadcast message..." />
              <div className="flex justify-between mt-1 text-[10px] text-gray-700 font-mono">
                <span>{form.message.split(' ').filter(Boolean).length} words</span>
                <span>{form.message.length} chars</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Audience</label>
                <select value={form.audience} onChange={e => setForm(p => ({ ...p, audience: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  <option value="all">All Contacts</option>
                  <option value="tag">By Tag</option>
                  <option value="segment">Custom Segment</option>
                </select>
              </div>
              {form.audience === 'tag' && (
                <div>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Tags</label>
                  <input value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg" placeholder="lead, webinar" />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={createBroadcast} disabled={!form.name || !form.message} className="btn-primary flex-1 justify-center"><Plus size={13} />Create Broadcast</button>
              <button onClick={() => setCreating(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
