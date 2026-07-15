import React, { useEffect, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import Panel from '../components/ui/Panel.jsx'
import { getAnalyticsOverview, getStores } from '../api/services.js'

const pieColors = ['#22543D', '#3E7A5B', '#E2A233', '#C4432B', '#4E7A3B', '#8A8064']

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [stores, setStores] = useState(['All stores'])
  const [range, setRange] = useState('6m')
  const [store, setStore] = useState('All stores')
  const [category, setCategory] = useState('All categories')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [overview, storeNames] = await Promise.all([getAnalyticsOverview(), getStores()])
        setAnalytics(overview.analytics)
        setStores(['All stores', ...storeNames])
      } catch (err) {
        setError('Unable to load analytics from the API.')
      } finally {
        setLoading(false)
      }
    }
    loadAnalytics()
  }, [])

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading analytics…</div>
  }

  if (error || !analytics) {
    return <div className="p-6 text-center text-tomato">{error || 'Analytics data is unavailable.'}</div>
  }

  const { monthlySpendTrend, storePerformance, priceVolatility, categorySpending, categoryInflation } = analytics

  return (
    <div className="space-y-6 animate-stamp">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-ink/60">Power BI-style reporting</p>
          <h2 className="font-display text-2xl font-semibold text-ink">Analytics Dashboard</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterSelect value={range} onChange={setRange} options={['1m', '3m', '6m', '1y']} label="Range" />
          <FilterSelect value={store} onChange={setStore} options={stores} label="Store" />
          <FilterSelect value={category} onChange={setCategory} options={['All categories', 'Grains', 'Dairy', 'Produce', 'Oils', 'Pulses', 'Snacks']} label="Category" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Monthly savings" eyebrow="Trend">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlySpendTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="month" stroke="#1B2B22" fontSize={12} />
              <YAxis stroke="#1B2B22" fontSize={12} />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="savings" stroke="#E2A233" strokeWidth={2} dot={{ r: 3 }} name="Savings (₹)" />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Store performance" eyebrow="Avg. savings % by store">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={storePerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="store" stroke="#1B2B22" fontSize={10} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis stroke="#1B2B22" fontSize={12} unit="%" />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="avgSavingsPct" fill="#22543D" radius={[4, 4, 0, 0]} name="Avg savings %" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Price volatility" eyebrow="By item">
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={priceVolatility}>
              <PolarGrid stroke="#D8D0BB" />
              <PolarAngleAxis dataKey="item" fontSize={11} stroke="#1B2B22" />
              <PolarRadiusAxis fontSize={10} stroke="#1B2B22" />
              <Radar dataKey="volatility" stroke="#C4432B" fill="#C4432B" fillOpacity={0.35} name="Volatility %" />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
            </RadarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Category spending" eyebrow="Share of basket">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={categorySpending} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {categorySpending.map((_, idx) => <Cell key={idx} fill={pieColors[idx % pieColors.length]} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel title="Inflation heatmap" eyebrow="Category vs severity">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categoryInflation.map((c) => {
            const intensity = Math.min(c.inflation / 10, 1)
            return (
              <div
                key={c.category}
                className="rounded-md p-4 text-center border border-ledger"
                style={{ backgroundColor: `rgba(196, 67, 43, ${0.08 + intensity * 0.35})` }}
              >
                <p className="text-xs text-ink/60">{c.category}</p>
                <p className="font-mono text-lg font-semibold mt-1">{c.inflation}%</p>
              </div>
            )
          })}
        </div>
      </Panel>
    </div>
  )
}

function FilterSelect({ value, onChange, options, label }) {
  return (
    <label className="text-xs text-ink/60">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-ledger bg-paper px-2.5 py-1.5 text-sm"
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}
