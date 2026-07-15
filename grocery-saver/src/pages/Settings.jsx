import React, { useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Button from '../components/ui/Button.jsx'
import { storesList } from '../data/mockData.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Settings() {
  const { user } = useAuth()
  const [monthlyBudget, setMonthlyBudget] = useState(12000)
  const [preferred, setPreferred] = useState(['Dmart', 'BigBasket'])
  const [currency, setCurrency] = useState('INR (\u20b9)')
  const [notifications, setNotifications] = useState({
    priceDrops: true,
    inflationAlerts: true,
    budgetExceeded: true,
    weeklyDigest: false,
  })
  const [saved, setSaved] = useState(false)

  function toggleStore(store) {
    setPreferred((prev) => (prev.includes(store) ? prev.filter((s) => s !== store) : [...prev, store]))
  }

  function toggleNotif(key) {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 animate-stamp max-w-3xl">
      <div>
        <p className="text-sm text-ink/60">Your account</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Profile & Settings</h2>
      </div>

      <Panel title="Profile" eyebrow="Account">
        <div className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-forest text-paper flex items-center justify-center text-lg font-semibold">
            {(user?.name || 'D')[0].toUpperCase()}
          </span>
          <div>
            <p className="font-medium">{user?.name || 'Demo Shopper'}</p>
            <p className="text-sm text-ink/50">{user?.email || 'demo@basket.app'}</p>
          </div>
        </div>
      </Panel>

      <Panel title="Budget preferences" eyebrow="Basket limits">
        <label className="block max-w-xs">
          <span className="text-sm font-medium text-ink/80">Monthly grocery budget (₹)</span>
          <input
            type="number"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-ledger bg-paper px-3 py-2 text-sm font-mono"
          />
        </label>
      </Panel>

      <Panel title="Preferred stores" eyebrow="Used for basket optimization">
        <div className="flex flex-wrap gap-2">
          {storesList.map((s) => (
            <button
              key={s}
              onClick={() => toggleStore(s)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                preferred.includes(s) ? 'bg-forest text-paper border-forest' : 'border-ledger text-ink/60 hover:bg-paperdim'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Notifications" eyebrow="Alert delivery">
        <div className="space-y-3">
          {[
            { key: 'priceDrops', label: 'Price-drop alerts' },
            { key: 'inflationAlerts', label: 'Inflation spike alerts' },
            { key: 'budgetExceeded', label: 'Budget exceeded alerts' },
            { key: 'weeklyDigest', label: 'Weekly savings digest' },
          ].map((n) => (
            <label key={n.key} className="flex items-center justify-between">
              <span className="text-sm">{n.label}</span>
              <input
                type="checkbox"
                checked={notifications[n.key]}
                onChange={() => toggleNotif(n.key)}
                className="rounded border-ledger w-4 h-4"
              />
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="Currency" eyebrow="Display format">
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="rounded-md border border-ledger bg-paper px-3 py-2 text-sm max-w-xs w-full"
        >
          <option>INR (₹)</option>
          <option>USD ($)</option>
          <option>EUR (€)</option>
          <option>GBP (£)</option>
        </select>
      </Panel>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave}>Save changes</Button>
        {saved && <span className="text-sm text-basil">Saved.</span>}
      </div>
    </div>
  )
}
