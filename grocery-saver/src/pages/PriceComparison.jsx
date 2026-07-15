import React, { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Search } from 'lucide-react'
import Panel from '../components/ui/Panel.jsx'
import { getProducts, getPriceComparison, getPriceHistory } from '../api/services.js'

export default function PriceComparison() {
  const [query, setQuery] = useState('Milk (1L)')
  const [products, setProducts] = useState([])
  const [rows, setRows] = useState([])
  const [priceHistory, setPriceHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts()
        setProducts(data)
      } catch (err) {
        setError('Unable to load product list.')
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  useEffect(() => {
    if (!query) return

    async function loadPriceData() {
      try {
        setError('')
        const [comparison, historyData] = await Promise.all([
          getPriceComparison(query),
          getPriceHistory(query),
        ])
        setRows(comparison.rows || [])
        setPriceHistory(historyData.history || [])
      } catch (err) {
        setError('Unable to load price comparison data.')
      }
    }

    loadPriceData()
  }, [query])

  const cheapest = rows.length ? Math.min(...rows.map((r) => r.price)) : 0

  if (loading) {
    return <div className="p-6 text-center text-ink/70">Loading price comparison…</div>
  }

  if (error) {
    return <div className="p-6 text-center text-tomato">{error}</div>
  }

  return (
    <div className="space-y-6 animate-stamp">
      <div>
        <p className="text-sm text-ink/60">Cross-store lookup</p>
        <h2 className="font-display text-2xl font-semibold text-ink">Price Comparison</h2>
      </div>

      <Panel>
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            list="items"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search an item…"
            className="w-full pl-9 pr-3 py-2 rounded-md border border-ledger bg-paper text-sm"
          />
          <datalist id="items">
            {products.map((p) => <option key={p.id} value={p.name} />)}
          </datalist>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title={`Store prices — ${query}`} eyebrow="Comparison">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/50 text-xs uppercase tracking-wide">
                <th className="pb-2">Store</th>
                <th className="pb-2 text-right">Price</th>
                <th className="pb-2 text-right">vs avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ledger/60">
              {rows.map((r) => (
                <tr key={r.store}>
                  <td className="py-2.5 font-medium">
                    {r.store}
                    {r.price === cheapest && (
                      <span className="ml-2 text-[10px] uppercase tracking-wide bg-basil/10 text-basil px-1.5 py-0.5 rounded-full">Cheapest</span>
                    )}
                  </td>
                  <td className="py-2.5 text-right font-mono">₹{r.price}</td>
                  <td className={`py-2.5 text-right font-mono ${r.delta < 0 ? 'text-basil' : r.delta > 0 ? 'text-tomato' : 'text-ink/40'}`}>
                    {r.delta > 0 ? '+' : ''}{r.delta}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title={`Price vs time — ${query}`} eyebrow="Historical trend">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={priceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BB" />
              <XAxis dataKey="date" stroke="#1B2B22" fontSize={12} />
              <YAxis stroke="#1B2B22" fontSize={12} domain={['dataMin - 3', 'dataMax + 3']} />
              <Tooltip contentStyle={{ background: '#FBF8F1', border: '1px solid #D8D0BB', borderRadius: 8, fontSize: 13 }} />
              <Line type="monotone" dataKey="price" stroke="#22543D" strokeWidth={2} dot={{ r: 3 }} name="Price (₹)" />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  )
}
