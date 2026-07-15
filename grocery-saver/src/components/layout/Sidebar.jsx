import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingBasket, TrendingUpDown, Sparkles, BarChart3,
  Flame, Store, Bell, Settings, DatabaseZap, Receipt
} from 'lucide-react'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/basket-optimizer', label: 'Basket Optimizer', icon: ShoppingBasket },
  { to: '/price-comparison', label: 'Price Comparison', icon: TrendingUpDown },
  { to: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/inflation-monitor', label: 'Inflation Monitor', icon: Flame },
  { to: '/store-optimization', label: 'Store Optimization', icon: Store },
  { to: '/price-tracker', label: 'Price Tracker', icon: Receipt },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/admin', label: 'Admin & Data', icon: DatabaseZap },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-ink/30 z-30 lg:hidden" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 h-screen w-64 bg-forest text-paper flex flex-col z-40 transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="px-5 py-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-marigold flex items-center justify-center font-display font-bold text-ink text-sm">₹</div>
            <div>
              <p className="font-display font-semibold leading-tight">Basket</p>
              <p className="text-[11px] text-paper/60 leading-tight">Savings Ledger</p>
            </div>
          </div>
        </div>
        <div className="perforated mx-5 bg-paper/20" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(251,248,241,0.25), rgba(251,248,241,0.25) 6px, transparent 6px, transparent 12px)' }} />
        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive ? 'bg-marigold text-ink' : 'text-paper/80 hover:bg-paper/10 hover:text-paper'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 text-[11px] text-paper/50 font-mono">v1.0 · MERN</div>
      </aside>
    </>
  )
}
