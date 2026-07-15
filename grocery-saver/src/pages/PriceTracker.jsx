import React, { useEffect, useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Badge from '../components/ui/Badge.jsx'
import { getTrackerItems, toggleTrackerAlert } from '../api/services.js'
import { BellOff, BellRing } from 'lucide-react'

export default function PriceTracker() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadTracker() {
      try {
        const data = await getTrackerItems()
        setItems(data.items || [])
      } catch (err) {
        setError('Unable to load tracked items.')
      } finally {
        setLoading(false)
      }
    }
    loadTracker()
  }, [])

  async function handleToggleAlert(id) {
    try {
      const result = await toggleTrackerAlert(id)
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, alert: result.alert } : item)))
    } catch (err) {
      console.error('Unable to toggle alert', err)
    }
  }

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading tracked products…</div>
  }

  if (error) {
    return <div className="p-6 text-center text-tomato">{error}</div>
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Moving-average ledger</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Price Tracker</h2>
      </div>

      <Panel title="Tracked products" eyebrow={`${items.length} items`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink/50 text-xs uppercase tracking-wide">
              <th className="pb-2">Product</th>
              <th className="pb-2 text-right">Current</th>
              <th className="pb-2 text-right">30-day avg</th>
              <th className="pb-2 text-right">Alert</th>
              <th className="pb-2 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ledger/60">
            {items.map((i) => {
              const above = i.current > i.avg
              return (
                <tr key={i.id}>
                  <td className="py-2.5 font-medium">{i.name}</td>
                  <td className={`py-2.5 text-right font-mono ${above ? 'text-tomato' : 'text-basil'}`}>₹{i.current}</td>
                  <td className="py-2.5 text-right font-mono text-ink/60">₹{i.avg}</td>
                  <td className="py-2.5 text-right">
                    <Badge tone={i.alert === 'Active' ? 'active' : 'off'}>{i.alert}</Badge>
                  </td>
                  <td className="py-2.5 text-right">
                    <button onClick={() => handleToggleAlert(i.id)} className="text-ink/50 hover:text-forest">
                      {i.alert === 'Active' ? <BellRing size={16} /> : <BellOff size={16} />}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
