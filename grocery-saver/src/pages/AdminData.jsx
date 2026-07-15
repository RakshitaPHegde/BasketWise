import React, { useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import { cronJobs, trackedProductsAdmin } from '../data/mockData.js'
import { RefreshCw, PlayCircle } from 'lucide-react'

export default function AdminData() {
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState('2026-07-06 03:00')

  function triggerRefresh() {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      setLastRefreshed(new Date().toISOString().slice(0, 16).replace('T', ' '))
    }, 1200)
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-ink/60">Pipeline oversight</p>
          <h2 className="font-display text-2xl font-semibold text-ink">Admin & Data Management</h2>
        </div>
        <Button onClick={triggerRefresh} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Trigger data refresh'}
        </Button>
      </div>

      <Panel title="Cron pipeline status" eyebrow={`Last refreshed ${lastRefreshed}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink/50 text-xs uppercase tracking-wide">
              <th className="pb-2">Job</th>
              <th className="pb-2">Schedule</th>
              <th className="pb-2">Last run</th>
              <th className="pb-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ledger/60">
            {cronJobs.map((j) => (
              <tr key={j.id}>
                <td className="py-2.5 font-medium font-mono text-xs">{j.name}</td>
                <td className="py-2.5 font-mono text-xs text-ink/60">{j.schedule}</td>
                <td className="py-2.5 text-xs text-ink/60">{j.lastRun}</td>
                <td className="py-2.5 text-right">
                  <Badge tone={j.status === 'Success' ? 'good' : 'high'}>{j.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel title="Tracked products" eyebrow={`${trackedProductsAdmin.length} products`} action={
        <span className="flex items-center gap-1 text-xs text-ink/50"><PlayCircle size={14} /> ETL: healthy</span>
      }>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink/50 text-xs uppercase tracking-wide">
              <th className="pb-2">Product</th>
              <th className="pb-2 text-right">Stores tracked</th>
              <th className="pb-2 text-right">Last updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ledger/60">
            {trackedProductsAdmin.map((p) => (
              <tr key={p.id}>
                <td className="py-2.5 font-medium">{p.name}</td>
                <td className="py-2.5 text-right font-mono">{p.stores}</td>
                <td className="py-2.5 text-right text-xs text-ink/60">{p.lastUpdated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
