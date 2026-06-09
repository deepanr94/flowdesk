'use client'
import { useState, useEffect, useRef } from 'react'
import { clsx } from 'clsx'
import { Send, Bot, RefreshCw, User, CheckCheck, Clock, Search, Filter, X, Tag, UserCheck, AlertCircle } from 'lucide-react'

const CH_CFG: any = { instagram: { icon: '📸', color: '#E1306C' }, facebook: { icon: '👥', color: '#1877F2' }, facebook_comment: { icon: '💬', color: '#4facfe' }, whatsapp: { icon: '📱', color: '#25D366' } }
const STATUS_CFG: any = { open: { label: 'Open', color: '#f59e0b' }, resolved: { label: 'Resolved', color: '#00e87a' }, bot: { label: 'Bot Active', color: '#3b82f6' }, snoozed: { label: 'Snoozed', color: '#6b7280' } }
const PRIORITY_CFG: any = { urgent: '#ef4444', high: '#f97316', normal: '#6b7280', low: '#374151' }

function timeAgo(ts: number) {
  const d = Date.now() - ts
  if (d < 60000) return `${Math.floor(d / 1000)}s`
  if (d < 3600000) return `${Math.floor(d / 60000)}m`
  if (d < 86400000) return `${Math.floor(d / 3600000)}h`
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function InboxPage() {
  const [convs, setConvs] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterChannel, setFilterChannel] = useState('all')
  const [search, setSearch] = useState('')
  const [insight, setInsight] = useState('')
  const [loadingInsight, setLoadingInsight] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/analytics?type=conversations').then(r => r.json()).then(setConvs)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selected?.messages?.length])

  async function sendMessage() {
    if (!selected || !reply.trim()) return
    setSending(true)
    const res = await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'send_message', conversationId: selected.id, content: reply, sentBy: 'agent', agentName: 'Gopal' }) })
    const msg = await res.json()
    setSelected((prev: any) => ({ ...prev, messages: [...prev.messages, msg], status: 'open', unreadCount: 0 }))
    setConvs(prev => prev.map(c => c.id === selected.id ? { ...c, lastMessage: msg, updatedAt: Date.now() } : c))
    setReply('')
    setSending(false)
  }

  async function generateAIReply() {
    if (!selected) return
    setGenerating(true)
    const lastInbound = [...selected.messages].reverse().find((m: any) => m.direction === 'inbound')
    if (!lastInbound) { setGenerating(false); return }
    const history = selected.messages.slice(-6).map((m: any) => ({ role: m.direction === 'inbound' ? 'user' : 'assistant', content: m.content }))
    const res = await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_reply', message: lastInbound.content, senderName: selected.contact?.firstName, channel: selected.channel, history }) })
    const data = await res.json()
    setReply(data.reply || '')
    setGenerating(false)
  }

  async function resolveConversation() {
    if (!selected) return
    await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update_conversation', id: selected.id, updates: { status: 'resolved', unreadCount: 0 } }) })
    setSelected((prev: any) => ({ ...prev, status: 'resolved' }))
    setConvs(prev => prev.map(c => c.id === selected.id ? { ...c, status: 'resolved' } : c))
  }

  async function getContactInsight() {
    if (!selected?.contact) return
    setLoadingInsight(true)
    const res = await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_analyze_contact', contact: selected.contact }) })
    const data = await res.json()
    setInsight(data.insight || '')
    setLoadingInsight(false)
  }

  const filtered = convs.filter(c => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false
    if (filterChannel !== 'all' && c.channel !== filterChannel) return false
    if (search && !c.contact?.name?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="flex-1 flex min-h-0">
      {/* Conversation list */}
      <div className="w-72 flex-shrink-0 border-r border-gray-800/60 flex flex-col bg-[#090910]">
        <div className="p-3 border-b border-gray-800/40">
          <div className="relative mb-2">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-600" />
            <input value={search} onChange={e => setSearch(e.target.value)} className="w-full text-xs pl-7 pr-3 py-2 rounded-lg" placeholder="Search conversations..." />
          </div>
          <div className="flex gap-1 flex-wrap">
            {['all', 'open', 'resolved', 'bot'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} className={clsx('text-[10px] px-2 py-1 rounded-md font-medium transition-all capitalize', filterStatus === s ? 'bg-[var(--brand-dim)] text-[var(--brand)] border border-[var(--brand-border)]' : 'bg-gray-900 text-gray-500 border border-gray-800')}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-gray-700 text-xs">No conversations</div>
          ) : filtered.map(conv => {
            const ch = CH_CFG[conv.channel] || {}
            const isSelected = selected?.id === conv.id
            return (
              <div key={conv.id} onClick={() => { setSelected(conv); setInsight('') }} className={clsx('flex items-start gap-3 p-3 cursor-pointer border-b border-gray-800/30 transition-all', isSelected ? 'bg-gray-800/60' : 'hover:bg-gray-900/60')}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0 font-bold" style={{ background: `${ch.color}20` }}>{conv.contact?.firstName?.[0] || '?'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-xs font-semibold text-gray-200 flex-1 truncate">{conv.contact?.name}</span>
                    {conv.unreadCount > 0 && <span className="w-4 h-4 rounded-full bg-[var(--brand)] text-black text-[9px] font-bold flex items-center justify-center flex-shrink-0">{conv.unreadCount}</span>}
                    <span className="text-[9px] text-gray-600 flex-shrink-0">{timeAgo(conv.updatedAt)}</span>
                  </div>
                  <div className="text-[11px] text-gray-600 truncate">{conv.lastMessage?.content}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[9px]">{ch.icon}</span>
                    <span className="text-[9px] text-gray-700 capitalize">{conv.channel}</span>
                    <span className="text-[9px]" style={{ color: PRIORITY_CFG[conv.priority] }}>● {conv.priority}</span>
                    {conv.botActive && <span className="text-[9px] text-blue-400">🤖 bot</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Conversation detail */}
      {!selected ? (
        <div className="flex-1 flex items-center justify-center text-gray-700">
          <div className="text-center"><CheckCheck size={36} className="mx-auto mb-3" /><p className="text-sm">Select a conversation</p></div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Header */}
          <div className="flex items-center gap-4 px-5 py-3 border-b border-gray-800/60 bg-[#090910] flex-shrink-0">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0" style={{ background: `${CH_CFG[selected.channel]?.color}20` }}>{selected.contact?.firstName?.[0]}</div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-white">{selected.contact?.name}</div>
              <div className="flex items-center gap-2 text-[11px] text-gray-600">
                <span>{CH_CFG[selected.channel]?.icon} {selected.channel}</span>
                {selected.contact?.phone && <span>· {selected.contact.phone}</span>}
                {selected.assignedTo && <span>· Assigned to {selected.assignedTo}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={clsx('text-[10px] px-2 py-1 rounded-full font-mono', selected.status === 'open' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20')}>
                {STATUS_CFG[selected.status]?.label}
              </span>
              {selected.status === 'open' && <button onClick={resolveConversation} className="btn-secondary text-xs py-1.5 px-3"><CheckCheck size={11} />Resolve</button>}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {selected.messages?.map((msg: any) => (
              <div key={msg.id} className={clsx('flex gap-2.5', msg.direction === 'outbound' ? 'justify-end' : 'justify-start')}>
                {msg.direction === 'inbound' && (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1" style={{ background: `${CH_CFG[selected.channel]?.color}20` }}>{selected.contact?.firstName?.[0]}</div>
                )}
                <div className={clsx('max-w-sm', msg.direction === 'outbound' ? 'items-end' : 'items-start')}>
                  <div className={clsx('rounded-2xl px-4 py-2.5 text-sm leading-relaxed', msg.direction === 'inbound' ? 'bg-gray-800 text-gray-100 rounded-tl-sm' : msg.aiGenerated ? 'text-black rounded-tr-sm' : 'bg-blue-600 text-white rounded-tr-sm')} style={msg.aiGenerated ? { background: 'var(--brand)' } : {}}>
                    {msg.content}
                  </div>
                  <div className={clsx('flex items-center gap-1.5 mt-1 text-[10px] text-gray-600', msg.direction === 'outbound' ? 'justify-end' : 'justify-start')}>
                    {msg.aiGenerated && <><Bot size={9} className="text-[var(--brand)]" /><span className="text-[var(--brand)]">AI</span></>}
                    {msg.agentName && <><User size={9} /><span>{msg.agentName}</span></>}
                    <span>{timeAgo(msg.timestamp)}</span>
                    {msg.status === 'read' && <CheckCheck size={10} className="text-blue-400" />}
                  </div>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Reply box */}
          <div className="border-t border-gray-800/60 p-4 bg-[#090910] flex-shrink-0">
            {insight && (
              <div className="mb-3 p-3 rounded-xl bg-[var(--brand-dim)] border border-[var(--brand-border)] text-xs text-gray-300 flex items-start gap-2">
                <Bot size={12} className="text-[var(--brand)] mt-0.5 flex-shrink-0" />
                <div className="flex-1">{insight}</div>
                <button onClick={() => setInsight('')}><X size={12} className="text-gray-600" /></button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <textarea value={reply} onChange={e => setReply(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }} className="flex-1 text-sm p-3 rounded-xl resize-none min-h-[44px] max-h-32" rows={2} placeholder="Type a reply... (Enter to send)" />
              <div className="flex flex-col gap-1.5">
                <button onClick={generateAIReply} disabled={generating} className="btn-secondary p-2.5 rounded-xl" title="AI Generate Reply">
                  {generating ? <RefreshCw size={14} className="spin text-[var(--brand)]" /> : <Bot size={14} className="text-[var(--brand)]" />}
                </button>
                <button onClick={sendMessage} disabled={sending || !reply.trim()} className="btn-primary p-2.5 rounded-xl" title="Send">
                  {sending ? <RefreshCw size={14} className="spin" /> : <Send size={14} />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex gap-2">
                <button onClick={getContactInsight} disabled={loadingInsight} className="btn-ghost text-[11px] py-1 px-2">
                  {loadingInsight ? <RefreshCw size={10} className="spin" /> : <AlertCircle size={10} />} AI Insight
                </button>
              </div>
              {reply && <span className="text-[10px] text-gray-600 font-mono">{reply.length} chars</span>}
            </div>
          </div>
        </div>
      )}

      {/* Contact panel */}
      {selected && (
        <div className="w-64 flex-shrink-0 border-l border-gray-800/60 bg-[#090910] overflow-y-auto p-4">
          <div className="text-center mb-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-2" style={{ background: `${CH_CFG[selected.channel]?.color}20` }}>{selected.contact?.firstName?.[0]}</div>
            <div className="text-sm font-semibold text-white">{selected.contact?.name}</div>
            <div className="text-xs text-gray-500">{selected.contact?.phone || selected.contact?.email || 'No contact info'}</div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-2">Tags</div>
              <div className="flex flex-wrap gap-1">
                {selected.contact?.tags?.map((tag: string) => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">#{tag}</span>
                ))}
                {selected.contact?.tags?.length === 0 && <span className="text-[10px] text-gray-700">No tags</span>}
              </div>
            </div>

            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-2">Custom Fields</div>
              {Object.entries(selected.contact?.customFields || {}).map(([key, val]: [string, any]) => (
                <div key={key} className="flex justify-between py-1">
                  <span className="text-[11px] text-gray-600 capitalize">{key.replace('_', ' ')}</span>
                  <span className="text-[11px] text-gray-300">{val}</span>
                </div>
              ))}
            </div>

            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-2">Flow History</div>
              {selected.contact?.flowHistory?.length > 0 ? selected.contact.flowHistory.map((fh: any) => (
                <div key={fh.flowId} className="text-[11px] py-1.5 border-b border-gray-800/50">
                  <div className="text-gray-300">{fh.flowName}</div>
                  <div className="text-gray-600">{new Date(fh.completedAt).toLocaleDateString()} · {fh.status}</div>
                </div>
              )) : <span className="text-[10px] text-gray-700">No flow history</span>}
            </div>

            <div>
              <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-2">Info</div>
              {[{ label: 'Channel', val: selected.channel }, { label: 'Status', val: selected.contact?.status }, { label: 'Subscribed', val: selected.contact?.subscribed ? 'Yes ✓' : 'No' }, { label: 'Last Seen', val: timeAgo(selected.contact?.lastSeen) }].map(({ label, val }) => (
                <div key={label} className="flex justify-between py-1">
                  <span className="text-[11px] text-gray-600">{label}</span>
                  <span className="text-[11px] text-gray-300 capitalize">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
