import React, { useEffect, useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Badge from '../components/ui/Badge.jsx'
import { getRecommendations } from '../api/services.js'
import { TrendingDown, TrendingUp, Clock3 } from 'lucide-react'

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState({ buyNow: [], buyLater: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadRecommendations() {
      try {
        const data = await getRecommendations()
        setRecommendations(data)
      } catch (err) {
        setError('Unable to load recommendations from the API.')
      } finally {
        setLoading(false)
      }
    }
    loadRecommendations()
  }, [])

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading recommendations…</div>
  }

  if (error) {
    return <div className="p-6 text-center text-tomato">{error}</div>
  }

  const { buyNow, buyLater } = recommendations

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Timing engine</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Recommendations</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Buy Now" eyebrow="Price-drop opportunities" action={<Badge tone="good">{buyNow.length}</Badge>}>
          <ul className="space-y-3">
            {buyNow.map((r) => (
              <li key={`${r.item}-${r.store}`} className="flex items-start gap-3 bg-paperdim/60 border border-ledger rounded-md p-3">
                <TrendingDown size={18} className="text-basil mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{r.item}</p>
                  <p className="text-xs text-ink/50">Best at {r.store} · {r.reason}</p>
                </div>
                <span className="font-mono text-sm text-basil">{r.change}%</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Buy Later" eyebrow="Wait it out" action={<Badge tone="medium">{buyLater.length}</Badge>}>
          <ul className="space-y-3">
            {buyLater.map((r) => (
              <li key={`${r.item}-${r.store}`} className="flex items-start gap-3 bg-paperdim/60 border border-ledger rounded-md p-3">
                <TrendingUp size={18} className="text-marigold mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{r.item}</p>
                  <p className="text-xs text-ink/50">{r.store} · {r.reason}</p>
                </div>
                <span className="font-mono text-sm text-marigold">+{r.change}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="How this is calculated" eyebrow="Methodology">
        <div className="flex items-start gap-3 text-sm text-ink/70">
          <Clock3 size={18} className="text-forest mt-0.5 shrink-0" />
          <p>
            Each item&apos;s current price is compared against its trailing 30/60/90-day moving average.
            A sustained deviation beyond a set threshold triggers a Buy Now or Buy Later signal,
            weighted by how volatile that item has historically been.
          </p>
        </div>
      </Panel>
    </div>
  )
}
