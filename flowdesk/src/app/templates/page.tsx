'use client'
import { useState, useEffect } from 'react'
import { Plus, X, Save, Sparkles, RefreshCw, Trash2 } from 'lucide-react'
import { clsx } from 'clsx'
import { v4 as uuid } from 'uuid'

// Shared channel config
const CH_OPTIONS = [{ value: 'all', label: 'All Channels' }, { value: 'instagram', label: '📸 Instagram' }, { value: 'facebook', label: '👥 Facebook' }, { value: 'whatsapp', label: '📱 WhatsApp' }]
const CATEGORIES = ['greeting', 'follow_up', 'promotion', 'support', 'notification', 'custom']

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [filterChannel, setFilterChannel] = useState('all')
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [aiPurpose, setAiPurpose] = useState('')

  useEffect(() => {
    fetch(`/api/analytics?type=templates${filterChannel !== 'all' ? `&channel=${filterChannel}` : ''}`).then(r => r.json()).then(setTemplates)
  }, [filterChannel])

  async function saveTemplate() {
    if (!editing) return
    setSaving(true)
    const res = await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save_template', template: editing }) })
    const saved = await res.json()
    setTemplates(prev => { const idx = prev.findIndex(t => t.id === saved.id); return idx >= 0 ? prev.map(t => t.id === saved.id ? saved : t) : [saved, ...prev] })
    setSaving(false); setEditing(null)
  }

  async function deleteTemplate(id: string) {
    await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete_template', id }) })
    setTemplates(prev => prev.filter(t => t.id !== id))
    if (editing?.id === id) setEditing(null)
  }

  async function generateContent() {
    if (!aiPurpose || !editing) return
    setGenerating(true)
    const res = await fetch('/api/flows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_message', purpose: aiPurpose, channel: editing.channel }) })
    const d = await res.json()
    setEditing((p: any) => ({ ...p, content: d.message }))
    setGenerating(false)
  }

  const CATEGORY_COLORS: any = { greeting: '#00e87a', follow_up: '#3b82f6', promotion: '#f59e0b', support: '#8b5cf6', notification: '#ec4899', custom: '#6b7280' }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-xl font-display font-bold text-white">Templates</h1><p className="text-xs text-gray-500 mt-0.5">Reusable messages for your flows and broadcasts</p></div>
        <button onClick={() => setEditing({ id: uuid(), name: '', channel: 'all', category: 'custom', content: '', variables: [], language: 'en', status: 'draft', usageCount: 0, createdAt: Date.now() })} className="btn-primary text-xs"><Plus size={13} />New Template</button>
      </div>

      <div className="flex gap-2 mb-4">
        {CH_OPTIONS.map(ch => (
          <button key={ch.value} onClick={() => setFilterChannel(ch.value)} className={clsx('text-xs px-3 py-1.5 rounded-lg transition-all', filterChannel === ch.value ? 'bg-[var(--brand-dim)] text-[var(--brand)] border border-[var(--brand-border)]' : 'bg-gray-900 text-gray-500 border border-gray-800')}>{ch.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {templates.map(t => (
          <div key={t.id} className="card card-hover p-4 cursor-pointer" onClick={() => setEditing({ ...t })}>
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs font-semibold text-gray-100 flex-1 mr-2">{t.name}</span>
              <button onClick={e => { e.stopPropagation(); deleteTemplate(t.id) }} className="btn-ghost p-1 opacity-0 group-hover:opacity-100"><Trash2 size={11} className="text-gray-600 hover:text-red-400" /></button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={{ background: `${CATEGORY_COLORS[t.category]}15`, color: CATEGORY_COLORS[t.category] }}>{t.category}</span>
              <span className="text-[10px] text-gray-600 capitalize">{t.channel}</span>
              <span className="text-[10px] text-gray-600 ml-auto">{t.usageCount} uses</span>
            </div>
            <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{t.content}</p>
            {t.variables?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">{t.variables.map((v: string) => <span key={v} className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-600 font-mono">{`{{${v}}}`}</span>)}</div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-xl p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-display font-bold text-white">{editing.usageCount === 0 ? 'New Template' : 'Edit Template'}</h2>
              <button onClick={() => setEditing(null)} className="btn-ghost p-1"><X size={15} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Template Name</label>
                <input value={editing.name} onChange={e => setEditing((p: any) => ({ ...p, name: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg" placeholder="Welcome Message" />
              </div>
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Channel</label>
                <select value={editing.channel} onChange={e => setEditing((p: any) => ({ ...p, channel: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  {CH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Category</label>
                <select value={editing.category} onChange={e => setEditing((p: any) => ({ ...p, category: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Variables (comma sep.)</label>
                <input value={editing.variables?.join(', ') || ''} onChange={e => setEditing((p: any) => ({ ...p, variables: e.target.value.split(',').map((v: string) => v.trim()).filter(Boolean) }))} className="w-full text-xs p-2.5 rounded-lg font-mono" placeholder="first_name, program_link" />
              </div>
            </div>
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] text-gray-600 uppercase tracking-wider font-mono">Message Content</label>
                <div className="flex items-center gap-2">
                  <input value={aiPurpose} onChange={e => setAiPurpose(e.target.value)} className="text-[11px] p-1.5 rounded-lg w-40" placeholder="AI: describe purpose..." />
                  <button onClick={generateContent} disabled={generating || !aiPurpose} className="btn-ghost text-[11px] py-1 px-2 border border-gray-700">
                    {generating ? <RefreshCw size={10} className="spin" /> : <Sparkles size={10} className="text-[var(--brand)]" />} Generate
                  </button>
                </div>
              </div>
              <textarea value={editing.content} onChange={e => setEditing((p: any) => ({ ...p, content: e.target.value }))} className="w-full text-xs p-3 rounded-lg h-32 resize-none leading-relaxed" placeholder="Template content... Use {{variable_name}} for dynamic values." />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={saveTemplate} disabled={saving || !editing.name || !editing.content} className="btn-primary flex-1 justify-center">{saving ? <><RefreshCw size={11} className="spin" />Saving...</> : <><Save size={11} />Save Template</>}</button>
              <button onClick={() => setEditing(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
