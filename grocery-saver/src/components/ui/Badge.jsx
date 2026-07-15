import React from 'react'

const styles = {
  high: 'bg-tomato/10 text-tomato border-tomato/30',
  medium: 'bg-marigold/10 text-marigold border-marigold/40',
  good: 'bg-basil/10 text-basil border-basil/30',
  neutral: 'bg-ink/5 text-ink/70 border-ink/10',
  active: 'bg-forest/10 text-forest border-forest/30',
  off: 'bg-ink/5 text-ink/40 border-ink/10',
}

export default function Badge({ children, tone = 'neutral' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${styles[tone] || styles.neutral}`}>
      {children}
    </span>
  )
}
