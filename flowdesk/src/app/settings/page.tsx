'use client'
import { useState, useEffect } from 'react'
import { clsx } from 'clsx'
import { Save, RefreshCw, Check, X, ExternalLink, Copy, CheckCircle, Shield, Zap, Globe } from 'lucide-react'

const PLANS = [
  { id: 'free', name: 'Free', price: 0, contacts: 500, messages: 1000, features: ['1 channel', '3 flows', 'Basic templates', 'Community support'] },
  { id: 'pro', name: 'Pro', price: 2499, contacts: 5000, messages: 25000, features: ['All channels', 'Unlimited flows', 'AI replies', 'Priority support', 'Broadcasts', 'Analytics'], popular: true },
  { id: 'business', name: 'Business', price: 7999, contacts: 50000, messages: 250000, features: ['Everything in Pro', 'Team inbox', 'Custom AI voice', 'API access', 'Dedicated support', 'White-label'] },
]

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="btn-ghost p-1.5 text-[11px]">
      {copied ? <Check size={11} className="text-[var(--brand)]" /> : <Copy size={11} />}
    </button>
  )
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className={clsx('toggle', on ? 'bg-[var(--brand)]' : 'bg-gray-700')}>
      <span className={clsx('toggle-dot', on ? 'left-[22px]' : 'left-[3px]')} />
    </button>
  )
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [tab, setTab] = useState('workspace')
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com'

  useEffect(() => { fetch('/api/analytics?type=settings').then(r => r.json()).then(setSettings) }, [])

  async function save() {
    setSaving(true)
    await fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update_settings', settings }) })
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2500)
  }

  if (!settings) return <div className="flex-1 flex items-center justify-center"><div className="spin w-6 h-6 rounded-full border-2 border-gray-700 border-t-[var(--brand)]" /></div>

  const TABS = ['workspace', 'integrations', 'ai', 'billing', 'webhooks']

  return (
    <div className="flex-1 flex min-h-0">
      <div className="w-44 border-r border-gray-800/60 bg-[#090910] p-3">
        <div className="text-[10px] text-gray-600 uppercase tracking-wider font-mono px-2 mb-2">Settings</div>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={clsx('w-full text-left px-2.5 py-2 rounded-lg text-xs mb-0.5 transition-all capitalize', tab === t ? 'bg-[var(--brand-dim)] text-[var(--brand)] font-semibold' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/40')}>{t}</button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-display font-bold text-white capitalize">{tab} Settings</h1>
          {tab !== 'billing' && (
            <button onClick={save} disabled={saving} className={clsx('btn-primary text-xs py-2 px-4', saved && 'bg-emerald-500')}>
              {saving ? <><RefreshCw size={11} className="spin" />Saving...</> : saved ? <><Check size={11} />Saved!</> : <><Save size={11} />Save Changes</>}
            </button>
          )}
        </div>

        {/* Workspace */}
        {tab === 'workspace' && (
          <div className="space-y-6 max-w-xl">
            <div className="card p-5">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Workspace Info</div>
              <div className="space-y-4">
                {[{ field: 'name', label: 'Business Name', ph: 'Lifewheel' }].map(({ field, label, ph }) => (
                  <div key={field}>
                    <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">{label}</label>
                    <input value={settings[field] || ''} onChange={e => setSettings((p: any) => ({ ...p, [field]: e.target.value }))} className="w-full text-sm p-3 rounded-xl" placeholder={ph} />
                  </div>
                ))}
                <div>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Timezone</label>
                  <select value={settings.timezone} onChange={e => setSettings((p: any) => ({ ...p, timezone: e.target.value }))} className="w-full text-sm p-3 rounded-xl">
                    {['Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York', 'America/Los_Angeles'].map(tz => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Automation Defaults</div>
              <div className="space-y-4">
                {[{ field: 'autoReplyEnabled', label: 'Auto-Reply Enabled' }, { field: 'humanHandoffEnabled', label: 'Human Handoff Enabled' }, { field: 'aiEnabled', label: 'AI Replies Enabled' }].map(({ field, label }) => (
                  <div key={field} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{label}</span>
                    <Toggle on={settings[field]} onChange={v => setSettings((p: any) => ({ ...p, [field]: v }))} />
                  </div>
                ))}
                <div>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Human Handoff Keyword</label>
                  <input value={settings.humanHandoffKeyword || ''} onChange={e => setSettings((p: any) => ({ ...p, humanHandoffKeyword: e.target.value }))} className="w-full text-sm p-3 rounded-xl" placeholder="human, agent, help" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Integrations */}
        {tab === 'integrations' && (
          <div className="space-y-4 max-w-xl">
            {[
              { key: 'instagram', icon: '📸', name: 'Instagram', desc: 'DM automation & comment replies', fields: [{ key: 'pageAccessToken', label: 'Page Access Token', type: 'password' }, { key: 'accountId', label: 'Instagram Account ID' }] },
              { key: 'facebook', icon: '👥', name: 'Facebook', desc: 'Messenger DMs & page comments', fields: [{ key: 'pageAccessToken', label: 'Page Access Token', type: 'password' }, { key: 'pageId', label: 'Facebook Page ID' }] },
              { key: 'whatsapp', icon: '📱', name: 'WhatsApp Business', desc: 'WABA auto-replies & templates', fields: [{ key: 'phoneNumberId', label: 'Phone Number ID' }, { key: 'accessToken', label: 'Access Token', type: 'password' }] },
              { key: 'aisensy', icon: '📣', name: 'AiSensy', desc: 'WhatsApp broadcasts & campaigns', fields: [{ key: 'apiKey', label: 'API Key', type: 'password' }, { key: 'username', label: 'Username' }] },
            ].map(({ key, icon, name, desc, fields }) => {
              const intg = settings.integrations?.[key] || {}
              return (
                <div key={key} className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{icon}</span>
                      <div>
                        <div className="text-sm font-semibold text-white">{name}</div>
                        <div className="text-xs text-gray-500">{desc}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={clsx('text-[10px] px-2 py-0.5 rounded-full font-mono', intg.connected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-gray-800 text-gray-600 border border-gray-700')}>
                        {intg.connected ? '● Connected' : '○ Not connected'}
                      </span>
                      <Toggle on={intg.connected || false} onChange={v => setSettings((p: any) => ({ ...p, integrations: { ...p.integrations, [key]: { ...p.integrations?.[key], connected: v } } }))} />
                    </div>
                  </div>
                  {fields.map(f => (
                    <div key={f.key} className="mb-3">
                      <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">{f.label}</label>
                      <input type={f.type || 'text'} value={intg[f.key] || ''} onChange={e => setSettings((p: any) => ({ ...p, integrations: { ...p.integrations, [key]: { ...p.integrations?.[key], [f.key]: e.target.value } } }))} className="w-full text-xs p-2.5 rounded-lg font-mono" placeholder={`Your ${f.label.toLowerCase()}`} />
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        )}

        {/* AI Settings */}
        {tab === 'ai' && (
          <div className="space-y-5 max-w-xl">
            <div className="card p-5">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Zap size={12} className="text-[var(--brand)]" />AI Configuration</div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Default AI Tone</label>
                  <input value={settings.aiTone || ''} onChange={e => setSettings((p: any) => ({ ...p, aiTone: e.target.value }))} className="w-full text-sm p-3 rounded-xl" placeholder="warm, professional, coaching-oriented" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">Brand Voice Description</label>
                  <textarea value={settings.brandVoice || ''} onChange={e => setSettings((p: any) => ({ ...p, brandVoice: e.target.value }))} className="w-full text-sm p-3 rounded-xl h-28 resize-none leading-relaxed" placeholder="Describe your brand voice, values and how you communicate..." />
                  <div className="text-[10px] text-gray-600 mt-1">This is fed to Claude when generating replies and broadcasts.</div>
                </div>
              </div>
            </div>
            <div className="card p-5">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Anthropic API Key</div>
              <div className="text-[11px] text-gray-600 mb-3">Your Claude API key for AI-powered features.</div>
              <input type="password" placeholder="sk-ant-..." className="w-full text-xs p-2.5 rounded-lg font-mono" />
              <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-2 text-[11px] text-[var(--brand)] hover:underline"><ExternalLink size={10} />Get API key →</a>
            </div>
          </div>
        )}

        {/* Webhooks */}
        {tab === 'webhooks' && (
          <div className="space-y-4 max-w-xl">
            <div className="card p-5">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Globe size={12} />Webhook Endpoints</div>
              {[
                { label: 'Meta (Instagram + Facebook)', url: `${appUrl}/api/webhooks/meta`, note: 'Use in Meta Developer App → Webhooks' },
                { label: 'WhatsApp Business (WABA)', url: `${appUrl}/api/webhooks/whatsapp`, note: 'Use in Meta App → WhatsApp → Configuration' },
              ].map(({ label, url, note }) => (
                <div key={label} className="mb-4">
                  <label className="text-[10px] text-gray-600 uppercase tracking-wider block mb-1.5 font-mono">{label}</label>
                  <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-xl px-3 py-2">
                    <code className="text-xs text-[var(--brand)] flex-1 font-mono">{url}</code>
                    <CopyBtn text={url} />
                  </div>
                  <div className="text-[10px] text-gray-600 mt-1">{note}</div>
                </div>
              ))}
            </div>
            <div className="card p-4 border-amber-500/20" style={{ background: 'rgba(245,158,11,0.04)' }}>
              <div className="text-xs text-amber-400 font-semibold mb-2">Setup Instructions</div>
              <ol className="space-y-1.5 text-[11px] text-gray-500">
                <li>1. Deploy app to Vercel with your domain</li>
                <li>2. Go to developers.facebook.com → your app → Webhooks</li>
                <li>3. Set callback URL to the Meta endpoint above</li>
                <li>4. Set verify token to match your META_VERIFY_TOKEN env var</li>
                <li>5. Subscribe to: messages, feed, messaging_postbacks</li>
                <li>6. Repeat for WhatsApp with the WhatsApp endpoint</li>
              </ol>
            </div>
          </div>
        )}

        {/* Billing */}
        {tab === 'billing' && (
          <div className="max-w-3xl">
            <div className="grid grid-cols-3 gap-4">
              {PLANS.map(plan => (
                <div key={plan.id} className={clsx('card p-5 relative', plan.popular && 'border-[var(--brand-border)]')} style={plan.popular ? { background: 'rgba(0,232,122,0.03)' } : {}}>
                  {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--brand)] text-black text-[10px] font-bold px-3 py-1 rounded-full">POPULAR</div>}
                  <div className="text-sm font-display font-bold text-white mb-1">{plan.name}</div>
                  <div className="text-2xl font-bold text-white mb-0.5">{plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString()}`}</div>
                  {plan.price > 0 && <div className="text-[10px] text-gray-600 mb-4">per month</div>}
                  <div className="space-y-1.5 mb-5">
                    <div className="flex justify-between text-xs"><span className="text-gray-500">Contacts</span><span className="text-gray-300">{plan.contacts.toLocaleString()}</span></div>
                    <div className="flex justify-between text-xs"><span className="text-gray-500">Messages</span><span className="text-gray-300">{plan.messages.toLocaleString()}/mo</span></div>
                  </div>
                  <div className="space-y-1.5 mb-5">
                    {plan.features.map(f => <div key={f} className="flex items-center gap-2 text-[11px] text-gray-400"><CheckCircle size={11} className="text-[var(--brand)] flex-shrink-0" />{f}</div>)}
                  </div>
                  <button className={plan.popular ? 'btn-primary w-full justify-center text-xs' : 'btn-secondary w-full justify-center text-xs'}>
                    {plan.id === 'free' ? 'Current Plan' : 'Upgrade'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
