import React from 'react'

export default function Panel({ title, eyebrow, action, children, className = '' }) {
  return (
    <div className={`bg-paper border border-ledger rounded-lg shadow-stamp ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div>
            {eyebrow && <p className="text-[11px] uppercase tracking-widest text-forest/70 font-semibold mb-0.5">{eyebrow}</p>}
            {title && <h3 className="font-display font-semibold text-ink text-base">{title}</h3>}
          </div>
          {action}
        </div>
      )}
      {(title || action) && <div className="perforated mx-5" />}
      <div className="p-5">{children}</div>
    </div>
  )
}
