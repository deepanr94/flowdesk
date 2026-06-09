'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { LayoutDashboard, GitBranch, MessageSquare, Users, Megaphone, FileText, BarChart2, Settings, Zap, ChevronDown, Bell, Search } from 'lucide-react'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/flows', label: 'Flows', icon: GitBranch },
  { href: '/inbox', label: 'Inbox', icon: MessageSquare, badge: '3' },
  { href: '/contacts', label: 'Contacts', icon: Users },
  { href: '/broadcasts', label: 'Broadcasts', icon: Megaphone },
  { href: '/templates', label: 'Templates', icon: FileText },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-gray-800/60 bg-[#090910]">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-gray-800/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--brand)' }}>
              <Zap size={15} className="text-black" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white tracking-tight">FlowDesk</div>
              <div className="text-[9px] text-gray-600 tracking-widest uppercase font-mono">Chat Automation</div>
            </div>
          </div>
        </div>

        {/* Workspace selector */}
        <div className="px-3 py-3 border-b border-gray-800/40">
          <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-gray-800/40 transition-colors text-left">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-orange-400 to-pink-500 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white">L</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-gray-200 truncate">Lifewheel</div>
              <div className="text-[10px] text-gray-600">Pro Plan</div>
            </div>
            <ChevronDown size={12} className="text-gray-600" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon, badge }) => {
            const active = path === href || path.startsWith(href + '/')
            return (
              <Link key={href} href={href} className={clsx('flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all', active ? 'bg-[var(--brand-dim)] text-[var(--brand)] font-semibold border border-[var(--brand-border)]' : 'text-gray-500 hover:text-gray-200 hover:bg-gray-800/50')}>
                <Icon size={15} />
                <span className="flex-1">{label}</span>
                {badge && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--brand)] text-black font-bold">{badge}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800/40">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-[11px] font-bold text-white">G</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-gray-300">Gopal Krishnan</div>
              <div className="text-[10px] text-gray-600">Admin</div>
            </div>
            <Bell size={13} className="text-gray-600" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
