import React from 'react'

export default function StatCard({ label, value, delta, deltaLabel, icon: Icon, positiveIsGood = true }) {
  const isPositive = delta > 0
  const isGood = positiveIsGood ? isPositive : !isPositive
  const deltaColor = delta === undefined ? '' : isGood ? 'text-basil' : 'text-tomato'

  return (
    <div className="relative bg-paper border border-ledger rounded-lg shadow-stamp p-5 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-receipt-edge opacity-70" />
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-wider text-ink/60 font-medium">{label}</p>
        {Icon && <Icon size={18} className="text-forest/70" />}
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold text-ink">{value}</p>
      {delta !== undefined && (
        <p className={`mt-1 text-xs font-mono ${deltaColor}`}>
          {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}% {deltaLabel}
        </p>
      )}
    </div>
  )
}
