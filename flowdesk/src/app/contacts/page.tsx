'use client'
import { useState, useEffect } from 'react'
import { clsx } from 'clsx'
import { Search, Plus, Filter, Tag, Download, Upload, Trash2, Users, RefreshCw, ChevronDown, X, Bot } from 'lucide-react'

const CH_CFG: any = { instagram: { icon: '📸', color: '#E1306C' }, facebook: { icon: '👥', color: '#1877F2' }, facebook_comment: { icon: '💬', color: '#4facfe' }, whatsapp: { icon: '📱', color: '#25D366' } }

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [search, setSearch] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [filterChannel, setFilterChannel] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [editing, setEditing] = useState<any>(null)
  const [insight, setInsight] = useState('')
  const [loading, setLoading] = useState(true)
  const [bulkTagInput, setBulkTagInput] = useState('')
  const [showBulkTag, setShowBulkTag] = useState(false)

  function load() {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (filterTag) params.set('tag', filterTag)
    if (filterChannel) params.set('channel', filterChannel)
    fetch(`/api/contacts?${params}`).then(r => r.json()).then(d => { setContacts(d.contacts); setStats(d.stats); setLoading(false) })
  }

  useEffect(() => { load() }, [search, filterTag, filterChannel])

  const allTags = Array.from(new Set(contacts.flatMap(c => c.tags)))

  async function saveContact(contact: any) {
    const action = contacts.find(c => c.id === contact.id) ? 'update' : 'create'
    const res = await fetch('/api/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, id: contact.id, contact, updates: contact }) })
    const saved = await res.json()
    setContacts(prev => { const idx = prev.findIndex(c => c.id === saved.id); return idx >= 0 ? prev.map(c => c.id === saved.id ? saved : c) : [saved, ...prev] })
    setEditing(null)
  }

  async function bulkTag() {
    if (!bulkTagInput.trim() || selected.size === 0) return
    const tags = bulkTagInput.split(',').map(t => t.trim()).filter(Boolean)
    await fetch('/api/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'bulk_tag', contactIds: [...selected], tags }) })
    setBulkTagInput(''); setShowBulkTag(false); setSelected(new Set()); load()
  }

  async function getInsight(contact: any) {
    const res = await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_analyze_contact', contact }) })
    const d = await res.json()
    setInsight(d.insight || '')
  }

  function toggleSelect(id: string) {
    setSelected(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-display font-bold text-white">Contacts</h1>
          <p className="text-xs text-gray-500 mt-0.5">{stats.total || 0} total · {stats.subscribed || 0} subscribed · {stats.new || 0} new this week</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditing({ id: `c_${Date.now()}`, name: '', channel: 'whatsapp', tags: [], customFields: {}, labels: [], flowHistory: [], status: 'active', subscribed: true, createdAt: Date.now(), lastSeen: Date.now() })} className="btn-primary text-xs"><Plus size={13} />Add Contact</button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[{ label: 'Total Contacts', val: stats.total || 0, color: '#3b82f6' }, { label: 'Active', val: stats.active || 0, color: '#00e87a' }, { label: 'Subscribed', val: stats.subscribed || 0, color: '#8b5cf6' }, { label: 'New This Week', val: stats.new || 0, color: '#f59e0b' }].map(({ label, val, color }) => (
          <div key={label} className="card p-4">
            <div className="text-2xl font-display font-bold mb-0.5" style={{ color }}>{val}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-64">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="w-full text-xs pl-7 pr-3 py-2 rounded-lg" placeholder="Search by name, phone, email..." />
        </div>
        <select value={filterChannel} onChange={e => setFilterChannel(e.target.value)} className="text-xs py-2 px-3 rounded-lg">
          <option value="">All Channels</option>
          <option value="instagram">📸 Instagram</option>
          <option value="facebook">👥 Facebook</option>
          <option value="whatsapp">📱 WhatsApp</option>
        </select>
        <select value={filterTag} onChange={e => setFilterTag(e.target.value)} className="text-xs py-2 px-3 rounded-lg">
          <option value="">All Tags</option>
          {allTags.map(tag => <option key={tag} value={tag}>#{tag}</option>)}
        </select>
        {selected.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-gray-400">{selected.size} selected</span>
            <button onClick={() => setShowBulkTag(true)} className="btn-secondary text-xs py-1.5"><Tag size={11} />Bulk Tag</button>
            <button onClick={() => setSelected(new Set())} className="btn-ghost text-xs py-1.5"><X size={11} />Clear</button>
          </div>
        )}
      </div>

      {/* Bulk tag panel */}
      {showBulkTag && (
        <div className="card p-4 mb-4 flex items-center gap-3" style={{ borderColor: 'rgba(0,232,122,0.2)' }}>
          <span className="text-xs text-gray-400">Add tags to {selected.size} contacts:</span>
          <input value={bulkTagInput} onChange={e => setBulkTagInput(e.target.value)} className="flex-1 text-xs p-2 rounded-lg" placeholder="hot-lead, webinar, campaign-1" />
          <button onClick={bulkTag} className="btn-primary text-xs"><Tag size={11} />Apply Tags</button>
          <button onClick={() => setShowBulkTag(false)} className="btn-ghost"><X size={12} /></button>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800/60">
              <th className="text-left px-4 py-3 text-[10px] text-gray-600 uppercase tracking-wider w-8">
                <input type="checkbox" onChange={e =>     setSelected(e.target.checked ? new Set(contacts.map(c => c.id)) : new Set())} checked={selected.size === contacts.length && contacts.length > 0} className="w-3.5 h-3.5" />
              </th>
              {['Name', 'Channel', 'Tags', 'Status', 'Last Seen', ''].map(h => (
                <th key={h} className="text-left px-3 py-3 text-[10px] text-gray-600 uppercase tracking-wider font-mono">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-gray-800/30">
                  {[...Array(6)].map((_, j) => <td key={j} className="px-3 py-3"><div className="shimmer rounded h-4 w-full" /></td>)}
                </tr>
              ))
            ) : contacts.map(contact => (
              <tr key={contact.id} className={clsx('border-b border-gray-800/20 hover:bg-gray-900/40 transition-colors', selected.has(contact.id) && 'bg-[var(--brand-dim)]')}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(contact.id)} onChange={() => toggleSelect(contact.id)} className="w-3.5 h-3.5" />
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: `${CH_CFG[contact.channel]?.color}20` }}>{contact.firstName?.[0] || contact.name[0]}</div>
                    <div>
                      <div className="text-xs font-semibold text-gray-100">{contact.name}</div>
                      <div className="text-[10px] text-gray-600">{contact.phone || contact.email || '—'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className="text-xs">{CH_CFG[contact.channel]?.icon} <span className="text-gray-400 capitalize">{contact.channel}</span></span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1">
                    {contact.tags.slice(0, 3).map((tag: string) => <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500">#{tag}</span>)}
                    {contact.tags.length > 3 && <span className="text-[10px] text-gray-600">+{contact.tags.length - 3}</span>}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', contact.status === 'active' ? 'dot-green' : 'dot-gray')} />
                    <span className="text-[11px] text-gray-400 capitalize">{contact.status}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-[11px] text-gray-600 font-mono">{new Date(contact.lastSeen).toLocaleDateString('en-IN')}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => { setEditing(contact); getInsight(contact) }} className="btn-ghost text-[11px] py-1 px-2">Edit</button>
                    <button onClick={() => getInsight(contact)} className="btn-ghost p-1.5" title="AI Insight"><Bot size={12} className="text-[var(--brand)]" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {contacts.length === 0 && !loading && (
          <div className="p-12 text-center text-gray-700"><Users size={28} className="mx-auto mb-3" /><p className="text-sm">No contacts found</p></div>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-display font-bold text-white">{editing.id?.startsWith('c_') ? 'Add Contact' : 'Edit Contact'}</h2>
              <button onClick={() => setEditing(null)} className="btn-ghost p-1"><X size={15} /></button>
            </div>
            {insight && (
              <div className="mb-4 p-3 rounded-xl bg-[var(--brand-dim)] border border-[var(--brand-border)] text-xs text-gray-300 flex gap-2">
                <Bot size={12} className="text-[var(--brand)] mt-0.5 flex-shrink-0" />{insight}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              {[{ field: 'name', label: 'Full Name', ph: 'Priya Sharma' }, { field: 'phone', label: 'Phone', ph: '919876543210' }, { field: 'email', label: 'Email', ph: 'priya@email.com' }].map(({ field, label, ph }) => (
                <div key={field} className={field === 'name' ? 'col-span-2' : ''}>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">{label}</label>
                  <input value={(editing as any)[field] || ''} onChange={e => setEditing((p: any) => ({ ...p, [field]: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg" placeholder={ph} />
                </div>
              ))}
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Channel</label>
                <select value={editing.channel} onChange={e => setEditing((p: any) => ({ ...p, channel: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  <option value="instagram">📸 Instagram</option>
                  <option value="facebook">👥 Facebook</option>
                  <option value="whatsapp">📱 WhatsApp</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Status</label>
                <select value={editing.status} onChange={e => setEditing((p: any) => ({ ...p, status: e.target.value }))} className="w-full text-xs p-2.5 rounded-lg">
                  <option value="active">Active</option>
                  <option value="unsubscribed">Unsubscribed</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Tags (comma separated)</label>
                <input value={editing.tags?.join(', ') || ''} onChange={e => setEditing((p: any) => ({ ...p, tags: e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean) }))} className="w-full text-xs p-2.5 rounded-lg" placeholder="lead, webinar, hot-prospect" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => saveContact(editing)} className="btn-primary flex-1 justify-center">Save Contact</button>
              <button onClick={() => setEditing(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
