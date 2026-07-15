import React, { useMemo, useState } from 'react'
import Panel from '../components/ui/Panel.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import { basketCatalog, substitutions, storesList } from '../data/mockData.js'
import { Plus, Trash2, Wand2 } from 'lucide-react'

export default function BasketOptimizer() {
  const [items, setItems] = useState([
    { ...basketCatalog[0], qty: 2 },
    { ...basketCatalog[1], qty: 1 },
    { ...basketCatalog[2], qty: 1 },
  ])
  const [budget, setBudget] = useState(1500)
  const [preferredStores, setPreferredStores] = useState(['Dmart', 'BigBasket'])
  const [optimized, setOptimized] = useState(null)

  const rawTotal = useMemo(() => items.reduce((s, i) => s + i.unitPrice * i.qty, 0), [items])

  function addItem(id) {
    const product = basketCatalog.find((p) => p.id === Number(id))
    if (!product || items.some((i) => i.id === product.id)) return
    setItems((prev) => [...prev, { ...product, qty: 1 }])
  }

  function updateQty(id, qty) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)))
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function toggleStore(store) {
    setPreferredStores((prev) => (prev.includes(store) ? prev.filter((s) => s !== store) : [...prev, store]))
  }

  function runOptimizer() {
    // Simulated optimization: apply a normalized ~14% saving via substitutions + store consolidation
    const savingsRate = 0.14
    const optimizedTotal = Math.round(rawTotal * (1 - savingsRate))
    setOptimized({
      total: optimizedTotal,
      savings: rawTotal - optimizedTotal,
      overBudget: optimizedTotal > budget,
      subs: substitutions,
    })
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Core engine</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Basket Optimizer</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Your basket" eyebrow="Items" className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <select
              onChange={(e) => e.target.value && addItem(e.target.value)}
              defaultValue=""
              className="flex-1 rounded-md border border-ledger bg-paper px-3 py-2 text-sm"
            >
              <option value="" disabled>Add a grocery item&hellip;</option>
              {basketCatalog.filter((p) => !items.some((i) => i.id === p.id)).map((p) => (
                <option key={p.id} value={p.id}>{p.name} &middot; {p.brand}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {items.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3 bg-paperdim/60 border border-ledger rounded-md px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{i.name}</p>
                  <p className="text-xs text-ink/50">{i.brand} &middot; ₹{i.unitPrice} each</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <input
                    type="number"
                    min={1}
                    value={i.qty}
                    onChange={(e) => updateQty(i.id, Number(e.target.value))}
                    className="w-16 rounded-md border border-ledger bg-paper px-2 py-1 text-sm font-mono text-center"
                  />
                  <button onClick={() => removeItem(i.id)} className="text-tomato/70 hover:text-tomato">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="text-sm text-ink/40 py-6 text-center">No items yet &mdash; add something above.</p>}
          </div>
        </Panel>

        <Panel title="Constraints" eyebrow="Set up">
          <label className="block mb-4">
            <span className="text-sm font-medium text-ink/80">Budget limit (₹)</span>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-ledger bg-paper px-3 py-2 text-sm font-mono"
            />
          </label>

          <span className="text-sm font-medium text-ink/80">Preferred stores</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {storesList.map((s) => (
              <button
                key={s}
                onClick={() => toggleStore(s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  preferredStores.includes(s) ? 'bg-forest text-paper border-forest' : 'border-ledger text-ink/60 hover:bg-paperdim'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="perforated my-5" />

          <div className="flex items-center justify-between text-sm mb-4">
            <span className="text-ink/60">Raw basket total</span>
            <span className="font-mono">₹{rawTotal}</span>
          </div>

          <Button className="w-full" onClick={runOptimizer} disabled={items.length === 0}>
            <Wand2 size={16} /> Optimize basket
          </Button>
        </Panel>
      </div>

      {optimized && (
        <Panel
          title="Optimized basket"
          eyebrow="Result"
          action={optimized.overBudget ? <Badge tone="high">Over budget</Badge> : <Badge tone="good">Within budget</Badge>}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div className="bg-paperdim/60 border border-ledger rounded-md p-4">
              <p className="text-xs text-ink/50 uppercase tracking-wide">Total cost</p>
              <p className="font-mono text-xl font-semibold mt-1">₹{optimized.total}</p>
            </div>
            <div className="bg-paperdim/60 border border-ledger rounded-md p-4">
              <p className="text-xs text-ink/50 uppercase tracking-wide">Expected savings</p>
              <p className="font-mono text-xl font-semibold mt-1 text-basil">₹{optimized.savings}</p>
            </div>
            <div className="bg-paperdim/60 border border-ledger rounded-md p-4">
              <p className="text-xs text-ink/50 uppercase tracking-wide">Budget limit</p>
              <p className="font-mono text-xl font-semibold mt-1">₹{budget}</p>
            </div>
          </div>

          <p className="text-sm font-medium text-ink/80 mb-2">Suggested substitutions</p>
          <ul className="space-y-2">
            {optimized.subs.map((s, idx) => (
              <li key={idx} className="flex items-center justify-between bg-paperdim/60 border border-ledger rounded-md px-3 py-2 text-sm">
                <span>{s.from} <span className="text-ink/40">&rarr;</span> {s.to}</span>
                <span className="font-mono text-basil">₹{Math.abs(s.delta)} cheaper</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
