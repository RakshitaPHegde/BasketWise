import React from 'react'

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-forest text-paper hover:bg-forestlight',
    secondary: 'bg-transparent border border-ledger text-ink hover:bg-paperdim',
    danger: 'bg-tomato text-paper hover:bg-tomato/90',
    ghost: 'bg-transparent text-ink/70 hover:bg-paperdim',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
