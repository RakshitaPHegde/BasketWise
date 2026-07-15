import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Panel from '../components/ui/Panel.jsx'
import { storeConsolidation } from '../data/mockData.js'
import { Store } from 'lucide-react'

export default function StoreOptimization() {
  const { singleStoreCost, multiStoreCost, savings, breakdown } = storeConsolidation

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Consolidation algorithm</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Store Optimization</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Panel eyebrow="Single-store cost">
          <p className="font-mono text-2xl font-semibold">₹{singleStoreCost}</p>
          <p className="text-xs text-ink/50 mt-1">If bought entirely at one store</p>
        </Panel>
        <Panel eyebrow="Multi-store cost">
          <p className="font-mono text-2xl font-semibold text-forest">₹{multiStoreCost}</p>
          <p className="text-xs text-ink/50 mt-1">Split across {breakdown.length} stores</p>
        </Panel>
        <Panel eyebrow="You save">
          <p className="font-mono text-2xl font-semibold text-basil">₹{savings}</p>
          <p className="text-xs text-ink/50 mt-1">By splitting the basket</p>
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Cost breakdown by store" eyebrow="This basket">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={breakdown} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis type="number" stroke="#1B2B22" fontSize={12} />
              <YAxis type="category" dataKey="store" stroke="#1B2B22" fontSize={12} width={110} />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="cost" fill="#22543D" radius={[0, 4, 4, 0]} name="Cost (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Recommended split" eyebrow="Store-by-store">
          <ul className="space-y-3">
            {breakdown.map((b) => (
              <li key={b.store} className="flex items-center gap-3 bg-paperdim/60 border border-ledger rounded-md p-3">
                <Store size={18} className="text-forest shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{b.store}</p>
                  <p className="text-xs text-ink/50">{b.items} items</p>
                </div>
                <span className="font-mono text-sm">₹{b.cost}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
