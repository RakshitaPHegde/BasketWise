import React, { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Wallet, PackageSearch, BellRing, Store as StoreIcon, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Panel from '../components/ui/Panel.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import Badge from '../components/ui/Badge.jsx'
import { getAnalyticsOverview, getRecommendations } from '../api/services.js'

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [recommendations, setRecommendations] = useState({ buyNow: [], buyLater: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [overview, rec] = await Promise.all([getAnalyticsOverview(), getRecommendations()])
        setDashboard(overview.dashboard)
        setRecommendations(rec)
      } catch (err) {
        setError('Unable to load dashboard data from the API.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading dashboard…</div>
  }

  if (error || !dashboard) {
    return <div className="p-6 text-center text-tomato">{error || 'Dashboard data is unavailable.'}</div>
  }

  const { totalSavings, savingsChangePct, itemsTracked, activeAlerts, storesCompared, currentBasketCost, singleStoreCost, monthlySpendTrend } = dashboard
  const { buyNow, buyLater } = recommendations

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">This week&apos;s snapshot</p>
        <h2 className="font-display text-2xl font-semibold text-ink">
          You&apos;ve saved <span className="text-forest">₹{totalSavings.toLocaleString('en-IN')}</span> this month
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Savings" value={`₹${totalSavings.toLocaleString('en-IN')}`} delta={savingsChangePct} deltaLabel="vs last month" icon={Wallet} />
        <StatCard label="Items Tracked" value={itemsTracked} icon={PackageSearch} />
        <StatCard label="Active Price Alerts" value={activeAlerts} icon={BellRing} />
        <StatCard label="Stores Compared" value={storesCompared} icon={StoreIcon} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Panel title="Monthly spend vs savings" eyebrow="Trend" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlySpendTrend}>
              <defs>
                <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22543D" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#22543D" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="save" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E2A233" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#E2A233" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="month" stroke="#1B2B22" fontSize={12} />
              <YAxis stroke="#1B2B22" fontSize={12} />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="spend" name="Basket spend (₹)" stroke="#22543D" fill="url(#spend)" strokeWidth={2} />
              <Area type="monotone" dataKey="savings" name="Savings (₹)" stroke="#E2A233" fill="url(#save)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Cheapest store combination" eyebrow="This week">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink/60">Single-store cost</span>
              <span className="font-mono text-sm">₹{singleStoreCost}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink/60">Multi-store cost</span>
              <span className="font-mono text-sm text-forest font-semibold">₹{currentBasketCost}</span>
            </div>
            <div className="perforated" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">You save</span>
              <span className="font-mono text-lg font-semibold text-basil">
                ₹{Math.max(0, singleStoreCost - currentBasketCost)}
              </span>
            </div>
            <Link to="/store-optimization" className="mt-2 inline-flex items-center gap-1 text-sm text-forest hover:underline">
              See store breakdown <ArrowRight size={14} />
            </Link>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Buy Now" eyebrow="Recommendations" action={<Badge tone="good">{buyNow.length} opportunities</Badge>}>
          <ul className="divide-y divide-ledger/60">
            {buyNow.map((r) => (
              <li key={`${r.item}-${r.store}`} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">{r.item}</p>
                  <p className="text-xs text-ink/50">{r.store} &middot; {r.reason}</p>
                </div>
                <span className="font-mono text-sm text-basil">{r.change}%</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Buy Later" eyebrow="Recommendations" action={<Badge tone="medium">{buyLater.length} to watch</Badge>}>
          <ul className="divide-y divide-ledger/60">
            {buyLater.map((r) => (
              <li key={`${r.item}-${r.store}`} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">{r.item}</p>
                  <p className="text-xs text-ink/50">{r.store} &middot; {r.reason}</p>
                </div>
                <span className="font-mono text-sm text-marigold">+{r.change}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
