import React, { useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Badge from '../components/ui/Badge.jsx'
import { alerts as initialAlerts } from '../data/mockData.js'
import { AlertTriangle, TrendingDown, Wallet, X } from 'lucide-react'

const icons = { 'inflation': AlertTriangle, 'price-drop': TrendingDown, 'budget': Wallet }
const severityTone = { high: 'high', medium: 'medium', good: 'good' }

export default function AlertsCenter() {
  const [alerts, setAlerts] = useState(initialAlerts)
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? alerts : alerts.filter((a) => a.type === filter)

  function dismiss(id) {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Everything that needs your attention</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Alerts Center</h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'price-drop', label: 'Price drops' },
          { key: 'inflation', label: 'Inflation' },
          { key: 'budget', label: 'Budget' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filter === f.key ? 'bg-forest text-paper border-forest' : 'border-ledger text-ink/60 hover:bg-paperdim'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Panel title="Active alerts" eyebrow={`${filtered.length} showing`}>
        {filtered.length === 0 ? (
          <p className="text-sm text-ink/40 py-6 text-center">Nothing here &mdash; you&apos;re all caught up.</p>
        ) : (
          <ul className="divide-y divide-ledger/60">
            {filtered.map((a) => {
              const Icon = icons[a.type] || AlertTriangle
              return (
                <li key={a.id} className="py-3 flex items-start gap-3">
                  <Icon size={18} className={`mt-0.5 shrink-0 ${a.severity === 'good' ? 'text-basil' : a.severity === 'high' ? 'text-tomato' : 'text-marigold'}`} />
                  <div className="flex-1">
                    <p className="text-sm">{a.message}</p>
                    <p className="text-xs text-ink/40 mt-0.5">{a.time}</p>
                  </div>
                  <Badge tone={severityTone[a.severity]}>{a.severity}</Badge>
                  <button onClick={() => dismiss(a.id)} className="text-ink/30 hover:text-tomato">
                    <X size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </div>
  )
}
