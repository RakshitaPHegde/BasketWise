import React, { useEffect, useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import Panel from '../components/ui/Panel.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { getInflationTrend, getInflationCategory, getInflationKpis } from '../api/services.js'
import { Flame, ShieldCheck } from 'lucide-react'

const barColors = ['#22543D', '#3E7A5B', '#E2A233', '#C4432B', '#4E7A3B', '#8A8064']

export default function InflationMonitor() {
  const [inflationTrend, setInflationTrend] = useState([])
  const [categoryInflation, setCategoryInflation] = useState([])
  const [inflationKpis, setInflationKpis] = useState({ highestRising: { name: '', pct: 0 }, mostStable: { name: '', pct: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadInflation() {
      try {
        const [trendRes, categoryRes, kpisRes] = await Promise.all([
          getInflationTrend(),
          getInflationCategory(),
          getInflationKpis(),
        ])
        setInflationTrend(trendRes.trend || [])
        setCategoryInflation(categoryRes.categories || [])
        setInflationKpis(kpisRes)
      } catch (err) {
        setError('Unable to load inflation data from the API.')
      } finally {
        setLoading(false)
      }
    }
    loadInflation()
  }, [])

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading inflation data…</div>
  }

  if (error) {
    return <div className="p-6 text-center text-tomato">{error}</div>
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Spike detection</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Inflation Monitor</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Highest rising item" value={inflationKpis.highestRising?.name || '—'} delta={inflationKpis.highestRising?.pct} deltaLabel="past 30 days" icon={Flame} positiveIsGood={false} />
        <StatCard label="Most stable item" value={inflationKpis.mostStable?.name || '—'} delta={inflationKpis.mostStable?.pct} deltaLabel="past 30 days" icon={ShieldCheck} positiveIsGood={false} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Inflation trend" eyebrow="Basket-wide, monthly">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={inflationTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="month" stroke="#1B2B22" fontSize={12} />
              <YAxis stroke="#1B2B22" fontSize={12} unit="%" />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="inflation" stroke="#C4432B" strokeWidth={2} dot={{ r: 3 }} name="Inflation %" />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Category-wise inflation" eyebrow="Current month">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryInflation}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="category" stroke="#1B2B22" fontSize={11} />
              <YAxis stroke="#1B2B22" fontSize={12} unit="%" />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="inflation" radius={[4, 4, 0, 0]}>
                {categoryInflation.map((_, idx) => <Cell key={idx} fill={barColors[idx % barColors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  )
}
