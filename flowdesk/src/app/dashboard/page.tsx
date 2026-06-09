'use client'
import { useState, useEffect } from 'react'
import { TrendingUp, MessageSquare, Users, Zap, GitBranch, Megaphone, ArrowUpRight, Instagram, Facebook, RefreshCw } from 'lucide-react'
import { clsx } from 'clsx'

const CHANNEL_CFG: Record<string, { icon: string; color: string; bg: string }> = {
  instagram: { icon: '📸', color: '#E1306C', bg: 'rgba(225,48,108,0.1)' },
  facebook: { icon: '👥', color: '#1877F2', bg: 'rgba(24,119,242,0.1)' },
  whatsapp: { icon: '📱', color: '#25D366', bg: 'rgba(37,211,102,0.1)' },
}

function Stat({ label, value, sub, icon: Icon, color, delta }: any) {
  return (
    <div className="card p-5 animate-fade-up">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
          <Icon size={16} style={{ color }} />
        </div>
        {delta && <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1"><ArrowUpRight size={11} />{delta}</span>}
      </div>
      <div className="text-2xl font-display font-bold text-white mb-0.5">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
      {sub && <div className="text-[10px] text-gray-600 mt-1 font-mono">{sub}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const [flows, setFlows] = useState<any[]>([])
  const [broadcasts, setBroadcasts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics?type=analytics').then(r => r.json()),
      fetch('/api/flows').then(r => r.json()),
      fetch('/api/broadcasts').then(r => r.json()),
    ]).then(([analytics, fl, br]) => { setData(analytics); setFlows(fl.slice(0, 4)); setBroadcasts(br.slice(0, 3)); setLoading(false) })
  }, [])

  if (loading) return <div className="flex-1 flex items-center justify-center"><div className="spin w-6 h-6 rounded-full border-2 border-gray-700 border-t-[var(--brand)]" /></div>

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-xs text-gray-500 mt-0.5">Last 7 days · All channels</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono"><span className="w-1.5 h-1.5 rounded-full dot-green inline-block animate-pulse-dot" />Live</span>
          <button className="btn-secondary text-xs py-1.5 px-3"><RefreshCw size={12} />Refresh</button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-4 mb-6 stagger">
        <Stat label="Messages Sent" value={data?.messages?.sent?.toLocaleString()} sub={`${data?.messages?.automated} automated`} icon={MessageSquare} color="#3b82f6" delta="+12%" />
        <Stat label="Active Contacts" value={data?.contacts?.total?.toLocaleString()} sub={`${data?.contacts?.new} new this week`} icon={Users} color="#8b5cf6" delta="+8%" />
        <Stat label="Flows Triggered" value={data?.flows?.triggered?.toLocaleString()} sub={`${100 - data?.flows?.dropoffRate}% completion rate`} icon={GitBranch} color="#00e87a" delta="+23%" />
        <Stat label="Revenue Attributed" value={`₹${(data?.revenue?.attributed / 100000).toFixed(1)}L`} sub="From automated flows" icon={TrendingUp} color="#f59e0b" delta="+18%" />
      </div>

      {/* Channel breakdown */}
      <div className="card p-5 mb-6">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Channel Performance</div>
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(data?.channels || {}).filter(([ch]) => ['instagram', 'facebook', 'whatsapp'].includes(ch)).map(([ch, stats]: [string, any]) => {
            const cfg = CHANNEL_CFG[ch]
            return (
              <div key={ch} className="rounded-xl p-4" style={{ background: cfg.bg, border: `1px solid ${cfg.color}25` }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{cfg.icon}</span>
                  <span className="text-sm font-semibold capitalize" style={{ color: cfg.color }}>{ch}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><div className="text-xl font-bold text-white">{stats.messages?.toLocaleString()}</div><div className="text-[10px] text-gray-500">Messages</div></div>
                  <div><div className="text-xl font-bold text-white">{stats.contacts?.toLocaleString()}</div><div className="text-[10px] text-gray-500">Contacts</div></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Active Flows */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Flows</div>
            <a href="/flows" className="text-[11px] text-[var(--brand)] hover:underline">View all →</a>
          </div>
          <div className="space-y-2">
            {flows.map(flow => (
              <div key={flow.id} className="flex items-center gap-3 py-2.5 px-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
                <div className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', flow.status === 'active' ? 'dot-green' : flow.status === 'paused' ? 'dot-amber' : 'dot-gray')} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-gray-200 truncate">{flow.name}</div>
                  <div className="text-[10px] text-gray-600">{flow.stats?.sent} sent · {flow.stats?.converted} converted</div>
                </div>
                <span className="text-[10px] text-gray-600 font-mono capitalize">{flow.channel}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Broadcasts */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recent Broadcasts</div>
            <a href="/broadcasts" className="text-[11px] text-[var(--brand)] hover:underline">View all →</a>
          </div>
          <div className="space-y-2">
            {broadcasts.map(bc => {
              const openRate = bc.stats?.sent > 0 ? Math.round((bc.stats.read / bc.stats.sent) * 100) : 0
              return (
                <div key={bc.id} className="py-2.5 px-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', bc.status === 'sent' ? 'dot-green' : bc.status === 'scheduled' ? 'dot-blue' : 'dot-gray')} />
                    <span className="text-xs font-medium text-gray-200 flex-1 truncate">{bc.name}</span>
                    <span className="text-[10px] text-gray-600 capitalize">{bc.status}</span>
                  </div>
                  <div className="flex items-center gap-4 ml-3.5">
                    <span className="text-[10px] text-gray-600">{bc.audience?.totalContacts?.toLocaleString()} contacts</span>
                    {bc.status === 'sent' && <span className="text-[10px] text-emerald-400">{openRate}% open rate</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
