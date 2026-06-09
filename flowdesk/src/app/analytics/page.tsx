'use client'
import { useState, useEffect } from 'react'
import { TrendingUp, MessageSquare, Users, GitBranch, Megaphone, Zap, ArrowUpRight, BarChart2 } from 'lucide-react'

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => { fetch('/api/analytics?type=analytics').then(r => r.json()).then(setData) }, [])

  if (!data) return <div className="flex-1 flex items-center justify-center"><div className="spin w-6 h-6 rounded-full border-2 border-gray-700 border-t-[var(--brand)]" /></div>

  const metrics = [
    { label: 'Messages Sent', val: data.messages.sent.toLocaleString(), sub: `${data.messages.automated} automated`, icon: MessageSquare, color: '#3b82f6', change: '+12%' },
    { label: 'Messages Received', val: data.messages.received.toLocaleString(), sub: 'Inbound messages', icon: MessageSquare, color: '#8b5cf6', change: '+8%' },
    { label: 'New Contacts', val: data.contacts.new.toLocaleString(), sub: `${data.contacts.total} total`, icon: Users, color: '#00e87a', change: '+23%' },
    { label: 'Flows Triggered', val: data.flows.triggered.toLocaleString(), sub: `${100 - data.flows.dropoffRate}% completion`, icon: GitBranch, color: '#f59e0b', change: '+15%' },
    { label: 'Broadcasts Sent', val: data.broadcasts.sent.toString(), sub: `${data.broadcasts.openRate}% open rate`, icon: Megaphone, color: '#ec4899', change: '+4%' },
    { label: 'Automation Rate', val: `${Math.round((data.messages.automated / data.messages.sent) * 100)}%`, sub: 'Messages automated', icon: Zap, color: '#06b6d4', change: '+5%' },
    { label: 'Click Rate', val: `${data.broadcasts.clickRate}%`, sub: 'Avg across broadcasts', icon: TrendingUp, color: '#f97316', change: '+2.3%' },
    { label: 'Revenue Attributed', val: `₹${(data.revenue.attributed / 100000).toFixed(1)}L`, sub: 'From automated flows', icon: TrendingUp, color: '#00e87a', change: '+18%' },
  ]

  const channelData = Object.entries(data.channels).filter(([ch]: any) => ['instagram', 'facebook', 'whatsapp'].includes(ch))
  const CH_CFG: any = { instagram: { icon: '📸', color: '#E1306C' }, facebook: { icon: '👥', color: '#1877F2' }, whatsapp: { icon: '📱', color: '#25D366' } }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-xl font-display font-bold text-white">Analytics</h1><p className="text-xs text-gray-500 mt-0.5">Performance overview · Last 7 days</p></div>
        <div className="flex items-center gap-2">
          {['7d', '30d', '90d'].map(p => (
            <button key={p} className={`text-xs px-3 py-1.5 rounded-lg ${p === '7d' ? 'bg-[var(--brand-dim)] text-[var(--brand)] border border-[var(--brand-border)]' : 'bg-gray-900 text-gray-500 border border-gray-800'}`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Metric grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {metrics.map(({ label, val, sub, icon: Icon, color, change }) => (
          <div key={label} className="card p-4 animate-fade-up">
            <div className="flex items-start justify-between mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <Icon size={14} style={{ color }} />
              </div>
              <span className="text-[11px] text-emerald-400 flex items-center gap-0.5"><ArrowUpRight size={10} />{change}</span>
            </div>
            <div className="text-xl font-display font-bold text-white mb-0.5">{val}</div>
            <div className="text-[10px] text-gray-500">{label}</div>
            <div className="text-[10px] text-gray-700 mt-0.5 font-mono">{sub}</div>
          </div>
        ))}
      </div>

      {/* Channel breakdown */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {channelData.map(([ch, stats]: any) => {
          const cfg = CH_CFG[ch]
          const total = Object.values(data.channels).reduce((acc: number, c: any) => acc + (c.messages || 0), 0)
          const pct = total > 0 ? Math.round((stats.messages / total) * 100) : 0
          return (
            <div key={ch} className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">{cfg.icon}</span>
                <span className="text-sm font-semibold capitalize" style={{ color: cfg.color }}>{ch}</span>
                <span className="ml-auto text-xs font-bold text-white">{pct}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full mb-4">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: cfg.color }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-white">{stats.messages.toLocaleString()}</div>
                  <div className="text-[10px] text-gray-600">Messages</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-white">{stats.contacts.toLocaleString()}</div>
                  <div className="text-[10px] text-gray-600">Contacts</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Broadcast performance */}
      <div className="card p-5">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Broadcast Performance (Avg)</div>
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Delivery Rate', val: '94.2%', color: '#00e87a', sub: 'Of total sent' },
            { label: 'Open Rate', val: `${data.broadcasts.openRate}%`, color: '#3b82f6', sub: 'Read messages' },
            { label: 'Click Rate', val: `${data.broadcasts.clickRate}%`, color: '#f59e0b', sub: 'Link clicks' },
            { label: 'Conversion Rate', val: `${data.broadcasts.conversionRate}%`, color: '#8b5cf6', sub: 'Desired actions' },
          ].map(({ label, val, color, sub }) => (
            <div key={label} className="bg-gray-900/60 rounded-xl p-4 text-center">
              <div className="text-2xl font-display font-bold mb-1" style={{ color }}>{val}</div>
              <div className="text-xs text-gray-400 font-semibold">{label}</div>
              <div className="text-[10px] text-gray-600 mt-0.5">{sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
