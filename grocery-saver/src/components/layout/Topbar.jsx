import React, { useState } from 'react'
import { Menu, ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 bg-paperdim/90 backdrop-blur border-b border-ledger">
      <div className="flex items-center justify-between px-4 lg:px-8 py-4">
        <div className="flex items-center gap-3">
          <button className="lg:hidden text-ink" onClick={onMenuClick} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <h1 className="font-display font-semibold text-lg text-ink">{title}</h1>
        </div>
        <div className="relative">
          <button
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-ledger bg-paper hover:bg-paperdim transition-colors"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="w-7 h-7 rounded-full bg-forest text-paper flex items-center justify-center text-xs font-semibold">
              {(user?.name || 'D')[0].toUpperCase()}
            </span>
            <span className="text-sm font-medium hidden sm:inline">{user?.name || 'Demo Shopper'}</span>
            <ChevronDown size={14} />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-44 bg-paper border border-ledger rounded-md shadow-stamp py-1">
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-tomato hover:bg-paperdim"
              >
                <LogOut size={15} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
