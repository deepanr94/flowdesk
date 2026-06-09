'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { clsx } from 'clsx'
import { Plus, Play, Pause, Trash2, Copy, Sparkles, ChevronRight, X, Save, GitBranch, Zap, MessageSquare, GitMerge, Clock, Tag, Webhook, Bot, Users, ArrowRight } from 'lucide-react'

const NODE_TYPES = [
  { type: 'message', label: 'Send Message', icon: MessageSquare, color: '#3b82f6', desc: 'Send text, image or buttons' },
  { type: 'condition', label: 'Condition', icon: GitMerge, color: '#8b5cf6', desc: 'Branch based on input' },
  { type: 'collect_input', label: 'Collect Input', icon: Users, color: '#f59e0b', desc: 'Ask question, save answer' },
  { type: 'ai_reply', label: 'AI Reply', icon: Bot, color: '#00e87a', desc: 'Claude generates reply' },
  { type: 'delay', label: 'Wait / Delay', icon: Clock, color: '#64748b', desc: 'Pause before next step' },
  { type: 'tag', label: 'Add Tag', icon: Tag, color: '#ec4899', desc: 'Tag or label contact' },
  { type: 'notify_team', label: 'Notify Team', icon: Zap, color: '#f97316', desc: 'Alert a team member' },
  { type: 'webhook', label: 'Webhook', icon: Webhook, color: '#06b6d4', desc: 'Call external API' },
]

const TRIGGERS = [
  { type: 'keyword', label: 'Keyword Match', icon: '🔑', desc: 'Triggered when message matches keywords' },
  { type: 'comment_keyword', label: 'Comment Keyword', icon: '💬', desc: 'Comment contains keyword → DM flow' },
  { type: 'dm_optin', label: 'New DM', icon: '📩', desc: 'Anyone sends you a DM' },
  { type: 'story_reply', label: 'Story Reply', icon: '✨', desc: 'User replies to your story' },
  { type: 'post_comment', label: 'Post Comment', icon: '📝', desc: 'User comments on specific post' },
  { type: 'schedule', label: 'Scheduled', icon: '📅', desc: 'Run at specific time' },
]

function NodeCard({ node, selected, onSelect, onDelete, onUpdate }: any) {
  const cfg = NODE_TYPES.find(n => n.type === node.type)
  const Icon = cfg?.icon || MessageSquare
  const isEditing = selected
  return (
    <div
      className={clsx('flow-node card rounded-xl p-3 w-56 cursor-pointer select-none', selected && 'selected')}
      style={{ borderColor: selected ? cfg?.color : undefined }}
      onClick={() => onSelect(node.id)}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: `${cfg?.color}20`, border: `1px solid ${cfg?.color}40` }}>
          <Icon size={12} style={{ color: cfg?.color }} />
        </div>
        <span className="text-xs font-semibold text-gray-200 flex-1 truncate">{cfg?.label || node.type}</span>
        <button onClick={e => { e.stopPropagation(); onDelete(node.id) }} className="opacity-0 group-hover:opacity-100 w-4 h-4 flex items-center justify-center rounded text-gray-600 hover:text-red-400 transition-all">
          <X size={10} />
        </button>
      </div>
      {node.data?.text && <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{node.data.text}</p>}
      {node.data?.label && !node.data?.text && <p className="text-[11px] text-gray-600">{node.data.label}</p>}
      {node.data?.keywords?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {node.data.keywords.slice(0, 3).map((k: string) => (
            <span key={k} className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-800 text-gray-500">#{k}</span>
          ))}
        </div>
      )}
      {node.connections?.length > 0 && (
        <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-800">
          <ArrowRight size={10} className="text-gray-700" />
          <span className="text-[10px] text-gray-700">{node.connections.length} connection{node.connections.length !== 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  )
}

function NodeEditor({ node, onUpdate, onClose }: any) {
  const [data, setData] = useState(node.data || {})
  const cfg = NODE_TYPES.find(n => n.type === node.type)
  const [generating, setGenerating] = useState(false)

  async function generateMessage() {
    setGenerating(true)
    try {
      const res = await fetch('/api/flows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_message', purpose: data.text || 'friendly follow-up message', channel: 'instagram' }) })
      const d = await res.json()
      setData((prev: any) => ({ ...prev, text: d.message }))
    } catch (e) {} finally { setGenerating(false) }
  }

  return (
    <div className="w-72 card rounded-xl p-4 animate-slide-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${cfg?.color}20` }}>
            {cfg?.icon && <cfg.icon size={12} style={{ color: cfg.color }} />}
          </div>
          <span className="text-sm font-semibold text-white">{cfg?.label}</span>
        </div>
        <button className="btn-ghost p-1" onClick={onClose}><X size={13} /></button>
      </div>

      {node.type === 'message' && (
        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Message Text</label>
            <textarea value={data.text || ''} onChange={e => setData((p: any) => ({ ...p, text: e.target.value }))} className="w-full text-xs p-3 rounded-lg resize-none h-24" placeholder="Hi {{first_name}}! Welcome to..." />
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-gray-700">Use {'{{first_name}}'} for name</span>
              <button onClick={generateMessage} disabled={generating} className="text-[10px] text-[var(--brand)] hover:underline flex items-center gap-1">
                {generating ? '...' : <><Sparkles size={10} />AI Write</>}
              </button>
            </div>
          </div>
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Quick Reply Buttons</label>
            {(data.buttons || []).map((btn: string, i: number) => (
              <div key={i} className="flex gap-2 mb-1.5">
                <input value={btn} onChange={e => setData((p: any) => ({ ...p, buttons: p.buttons?.map((b: string, j: number) => j === i ? e.target.value : b) }))} className="flex-1 text-xs p-2 rounded-lg" placeholder={`Button ${i + 1}`} />
                <button onClick={() => setData((p: any) => ({ ...p, buttons: p.buttons?.filter((_: any, j: number) => j !== i) }))} className="text-gray-600 hover:text-red-400"><X size={12} /></button>
              </div>
            ))}
            <button onClick={() => setData((p: any) => ({ ...p, buttons: [...(p.buttons || []), ''] }))} className="btn-ghost text-[11px] py-1 px-2 w-full justify-center border border-dashed border-gray-700">+ Add Button</button>
          </div>
        </div>
      )}

      {node.type === 'condition' && (
        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Condition Type</label>
            <select value={data.condition || 'keyword_match'} onChange={e => setData((p: any) => ({ ...p, condition: e.target.value }))} className="w-full text-xs p-2 rounded-lg">
              <option value="keyword_match">Keyword Match</option>
              <option value="input_equals">Input Equals</option>
              <option value="has_tag">Has Tag</option>
              <option value="no_tag">Does Not Have Tag</option>
              <option value="field_equals">Custom Field Equals</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Keywords (comma separated)</label>
            <input value={(data.keywords || []).join(', ')} onChange={e => setData((p: any) => ({ ...p, keywords: e.target.value.split(',').map((k: string) => k.trim()).filter(Boolean) }))} className="w-full text-xs p-2 rounded-lg" placeholder="yes, interested, join" />
          </div>
        </div>
      )}

      {node.type === 'collect_input' && (
        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Question</label>
            <textarea value={data.question || ''} onChange={e => setData((p: any) => ({ ...p, question: e.target.value }))} className="w-full text-xs p-2 rounded-lg h-16 resize-none" placeholder="What is your goal?" />
          </div>
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Save answer as</label>
            <input value={data.fieldName || ''} onChange={e => setData((p: any) => ({ ...p, fieldName: e.target.value }))} className="w-full text-xs p-2 rounded-lg font-mono" placeholder="user_goal" />
          </div>
        </div>
      )}

      {node.type === 'delay' && (
        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Wait Duration</label>
            <div className="flex gap-2">
              <input type="number" value={data.amount || 1} onChange={e => setData((p: any) => ({ ...p, amount: parseInt(e.target.value) }))} className="flex-1 text-xs p-2 rounded-lg" min={1} />
              <select value={data.unit || 'hours'} onChange={e => setData((p: any) => ({ ...p, unit: e.target.value }))} className="flex-1 text-xs p-2 rounded-lg">
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {node.type === 'tag' && (
        <div>
          <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Tags to Add</label>
          <input value={(data.tags || []).join(', ')} onChange={e => setData((p: any) => ({ ...p, tags: e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean) }))} className="w-full text-xs p-2 rounded-lg" placeholder="hot-lead, webinar-attendee" />
        </div>
      )}

      {node.type === 'ai_reply' && (
        <div className="space-y-3">
          <div>
            <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">AI Instructions</label>
            <textarea value={data.prompt || ''} onChange={e => setData((p: any) => ({ ...p, prompt: e.target.value }))} className="w-full text-xs p-2 rounded-lg h-20 resize-none" placeholder="Answer their question about programs warmly" />
          </div>
          <div className="text-[10px] text-gray-600 bg-gray-900 rounded-lg p-2">
            Claude will generate a contextual reply based on the conversation history and your brand voice.
          </div>
        </div>
      )}

      <button onClick={() => { onUpdate(node.id, data); onClose() }} className="btn-primary w-full justify-center mt-4 text-xs">
        <Save size={12} /> Save Node
      </button>
    </div>
  )
}

export default function FlowsPage() {
  const [flows, setFlows] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [editingFlow, setEditingFlow] = useState<any>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'builder'>('list')
  const [aiGoal, setAiGoal] = useState('')
  const [aiChannel, setAiChannel] = useState('instagram')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetch('/api/flows').then(r => r.json()).then(setFlows) }, [])

  function openBuilder(flow: any) { setEditingFlow({ ...flow, nodes: [...flow.nodes] }); setView('builder') }

  function createNew() {
    const newFlow = { id: `f_${Date.now()}`, name: 'New Flow', channel: 'instagram', status: 'draft', trigger: { type: 'keyword', keywords: [], matchType: 'contains' }, nodes: [{ id: 'n_trigger', type: 'trigger', position: { x: 100, y: 60 }, data: { label: 'Trigger' }, connections: [] }], stats: { sent: 0, opened: 0, clicked: 0, converted: 0, optedOut: 0 }, tags: [], createdAt: Date.now(), updatedAt: Date.now() }
    setEditingFlow(newFlow)
    setView('builder')
  }

  async function generateFlow() {
    if (!aiGoal) return
    setGenerating(true)
    try {
      const res = await fetch('/api/flows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ai_suggest', goal: aiGoal, channel: aiChannel }) })
      const data = await res.json()
      const flow = { id: `f_${Date.now()}`, ...data, channel: aiChannel, status: 'draft', trigger: { type: 'keyword', keywords: [], matchType: 'contains' }, stats: { sent: 0, opened: 0, clicked: 0, converted: 0, optedOut: 0 }, tags: ['ai-generated'], createdAt: Date.now(), updatedAt: Date.now(), nodes: (data.nodes || []).map((n: any, i: number) => ({ id: `n_${i}`, position: { x: 100, y: 60 + i * 140 }, connections: i < (data.nodes?.length || 1) - 1 ? [`n_${i + 1}`] : [], ...n })) }
      setEditingFlow(flow)
      setView('builder')
      setAiGoal('')
    } catch (e) {} finally { setGenerating(false) }
  }

  async function saveFlow() {
    if (!editingFlow) return
    setSaving(true)
    const method = flows.find(f => f.id === editingFlow.id) ? 'update' : 'create'
    const res = await fetch('/api/flows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: method === 'update' ? 'update' : 'create', id: editingFlow.id, flow: editingFlow, updates: editingFlow }) })
    const saved = await res.json()
    setFlows(prev => { const idx = prev.findIndex(f => f.id === saved.id); return idx >= 0 ? prev.map(f => f.id === saved.id ? saved : f) : [saved, ...prev] })
    setSaving(false)
    setView('list')
  }

  async function toggleFlowStatus(id: string) {
    const res = await fetch('/api/flows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'toggle_status', id }) })
    const updated = await res.json()
    setFlows(prev => prev.map(f => f.id === updated.id ? updated : f))
  }

  function addNode(type: string) {
    if (!editingFlow) return
    const newNode = { id: `n_${Date.now()}`, type, position: { x: 100 + Math.random() * 200, y: 60 + editingFlow.nodes.length * 140 }, data: { label: NODE_TYPES.find(n => n.type === type)?.label || type }, connections: [] }
    setEditingFlow((prev: any) => ({ ...prev, nodes: [...prev.nodes, newNode] }))
    setSelectedNodeId(newNode.id)
  }

  function updateNode(nodeId: string, data: any) {
    setEditingFlow((prev: any) => ({ ...prev, nodes: prev.nodes.map((n: any) => n.id === nodeId ? { ...n, data } : n) }))
  }

  function deleteNode(nodeId: string) {
    setEditingFlow((prev: any) => ({ ...prev, nodes: prev.nodes.filter((n: any) => n.id !== nodeId).map((n: any) => ({ ...n, connections: n.connections.filter((c: string) => c !== nodeId) })) }))
    if (selectedNodeId === nodeId) setSelectedNodeId(null)
  }

  const selectedNode = editingFlow?.nodes?.find((n: any) => n.id === selectedNodeId)

  // ── BUILDER VIEW ──────────────────────────────────────────
  if (view === 'builder' && editingFlow) {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {/* Builder Header */}
        <div className="flex items-center gap-4 px-5 py-3 border-b border-gray-800/60 bg-[#090910] flex-shrink-0">
          <button onClick={() => setView('list')} className="btn-ghost text-xs py-1.5"><ChevronRight size={12} className="rotate-180" />Back</button>
          <div className="flex items-center gap-2 flex-1">
            <GitBranch size={14} className="text-gray-500" />
            <input value={editingFlow.name} onChange={e => setEditingFlow((p: any) => ({ ...p, name: e.target.value }))} className="bg-transparent border-none text-sm font-semibold text-white focus:outline-none" />
          </div>
          <div className="flex items-center gap-2">
            <select value={editingFlow.channel} onChange={e => setEditingFlow((p: any) => ({ ...p, channel: e.target.value }))} className="text-xs py-1.5 px-3 rounded-lg">
              <option value="instagram">📸 Instagram</option>
              <option value="facebook">👥 Facebook</option>
              <option value="whatsapp">📱 WhatsApp</option>
            </select>
            <select value={editingFlow.status} onChange={e => setEditingFlow((p: any) => ({ ...p, status: e.target.value }))} className="text-xs py-1.5 px-3 rounded-lg">
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
            <button onClick={saveFlow} disabled={saving} className="btn-primary text-xs py-2 px-4">{saving ? '...' : <><Save size={12} />Save Flow</>}</button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Node palette */}
          <div className="w-52 border-r border-gray-800/60 bg-[#090910] p-3 overflow-y-auto flex-shrink-0">
            <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-3">Add Nodes</div>
            <div className="space-y-1.5">
              {NODE_TYPES.map(({ type, label, icon: Icon, color, desc }) => (
                <button key={type} onClick={() => addNode(type)} className="w-full flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-900/50 hover:bg-gray-800/60 border border-gray-800/50 hover:border-gray-700 transition-all text-left group">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                    <Icon size={11} style={{ color }} />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-gray-300 group-hover:text-white">{label}</div>
                    <div className="text-[9px] text-gray-600">{desc}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Trigger config */}
            <div className="mt-4">
              <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-3">Trigger</div>
              <select value={editingFlow.trigger?.type || 'keyword'} onChange={e => setEditingFlow((p: any) => ({ ...p, trigger: { ...p.trigger, type: e.target.value } }))} className="w-full text-[11px] p-2 rounded-lg mb-2">
                {TRIGGERS.map(t => <option key={t.type} value={t.type}>{t.icon} {t.label}</option>)}
              </select>
              {(editingFlow.trigger?.type === 'keyword' || editingFlow.trigger?.type === 'comment_keyword') && (
                <input value={(editingFlow.trigger?.keywords || []).join(', ')} onChange={e => setEditingFlow((p: any) => ({ ...p, trigger: { ...p.trigger, keywords: e.target.value.split(',').map((k: string) => k.trim()).filter(Boolean) } }))} className="w-full text-[11px] p-2 rounded-lg" placeholder="yes, interested, join" />
              )}
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 flow-canvas overflow-auto relative bg-gray-950">
            <div className="relative" style={{ minWidth: 800, minHeight: 600, padding: 40 }}>
              {/* SVG connections */}
              <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
                {editingFlow.nodes.map((node: any) =>
                  node.connections.map((targetId: string) => {
                    const target = editingFlow.nodes.find((n: any) => n.id === targetId)
                    if (!target) return null
                    const x1 = node.position.x + 112; const y1 = node.position.y + 60
                    const x2 = target.position.x + 112; const y2 = target.position.y
                    return <path key={`${node.id}-${targetId}`} d={`M${x1},${y1} C${x1},${y1 + 50} ${x2},${y2 - 50} ${x2},${y2}`} className="connector" />
                  })
                )}
              </svg>

              {/* Nodes */}
              {editingFlow.nodes.map((node: any) => (
                <div key={node.id} className="absolute group" style={{ left: node.position.x, top: node.position.y }}>
                  <NodeCard node={node} selected={selectedNodeId === node.id} onSelect={setSelectedNodeId} onDelete={deleteNode} onUpdate={updateNode} />
                </div>
              ))}

              {/* Empty state */}
              {editingFlow.nodes.length <= 1 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ top: 200 }}>
                  <div className="text-center text-gray-700">
                    <GitBranch size={32} className="mx-auto mb-3" />
                    <div className="text-sm">Add nodes from the left panel</div>
                    <div className="text-xs mt-1">to build your automation flow</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Node editor panel */}
          {selectedNode && (
            <div className="w-80 border-l border-gray-800/60 bg-[#090910] p-4 overflow-y-auto flex-shrink-0">
              <NodeEditor node={selectedNode} onUpdate={updateNode} onClose={() => setSelectedNodeId(null)} />
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── LIST VIEW ─────────────────────────────────────────────
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-display font-bold text-white">Automation Flows</h1>
          <p className="text-xs text-gray-500 mt-0.5">{flows.filter(f => f.status === 'active').length} active flows</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={createNew} className="btn-secondary text-xs"><Plus size={13} />New Flow</button>
        </div>
      </div>

      {/* AI Flow Generator */}
      <div className="card p-5 mb-6" style={{ background: 'linear-gradient(135deg, rgba(0,232,122,0.05), rgba(59,130,246,0.05))', borderColor: 'rgba(0,232,122,0.15)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} className="text-[var(--brand)]" />
          <span className="text-sm font-semibold text-white">AI Flow Generator</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--brand-dim)] text-[var(--brand)] border border-[var(--brand-border)] font-mono">BETA</span>
        </div>
        <div className="flex gap-3">
          <input value={aiGoal} onChange={e => setAiGoal(e.target.value)} onKeyDown={e => e.key === 'Enter' && generateFlow()} className="flex-1 text-sm p-3 rounded-xl" placeholder="Describe your automation goal... e.g. 'Comment to DM flow for webinar sign-ups'" />
          <select value={aiChannel} onChange={e => setAiChannel(e.target.value)} className="text-sm p-3 rounded-xl">
            <option value="instagram">📸 Instagram</option>
            <option value="facebook">👥 Facebook</option>
            <option value="whatsapp">📱 WhatsApp</option>
          </select>
          <button onClick={generateFlow} disabled={generating || !aiGoal} className="btn-primary px-5">{generating ? <><span className="spin w-4 h-4 rounded-full border-2 border-black/30 border-t-black" />Building...</> : <><Sparkles size={13} />Generate Flow</>}</button>
        </div>
      </div>

      {/* Flow list */}
      <div className="space-y-3">
        {flows.map(flow => {
          const convRate = flow.stats?.sent > 0 ? ((flow.stats.converted / flow.stats.sent) * 100).toFixed(1) : '0.0'
          const openRate = flow.stats?.sent > 0 ? ((flow.stats.opened / flow.stats.sent) * 100).toFixed(0) : '0'
          return (
            <div key={flow.id} className="card card-hover p-5 flex items-center gap-5 group animate-fade-up">
              <div className={clsx('w-2 h-2 rounded-full flex-shrink-0', flow.status === 'active' ? 'dot-green' : flow.status === 'paused' ? 'dot-amber' : 'dot-gray')} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-100">{flow.name}</span>
                  {flow.tags?.map((tag: string) => <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500">#{tag}</span>)}
                </div>
                <div className="flex items-center gap-4 text-[11px] text-gray-600">
                  <span className="capitalize">📺 {flow.channel}</span>
                  <span>🔑 {flow.trigger?.type?.replace('_', ' ')}</span>
                  {flow.description && <span>{flow.description}</span>}
                </div>
              </div>
              <div className="flex items-center gap-6 text-center flex-shrink-0">
                {[{ label: 'Sent', val: flow.stats?.sent?.toLocaleString() }, { label: 'Opened', val: `${openRate}%` }, { label: 'Converted', val: `${convRate}%` }].map(({ label, val }) => (
                  <div key={label}><div className="text-sm font-bold text-white">{val}</div><div className="text-[10px] text-gray-600">{label}</div></div>
                ))}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleFlowStatus(flow.id)} className={clsx('toggle flex-shrink-0', flow.status === 'active' ? 'bg-[var(--brand)]' : 'bg-gray-700')}>
                  <span className={clsx('toggle-dot', flow.status === 'active' ? 'left-[22px]' : 'left-[3px]')} />
                </button>
                <button onClick={() => openBuilder(flow)} className="btn-secondary text-xs py-1.5 px-3">Edit</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
