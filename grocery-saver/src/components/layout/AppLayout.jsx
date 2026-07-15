import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

const titles = {
  '/': 'Dashboard',
  '/basket-optimizer': 'Basket Optimizer',
  '/price-comparison': 'Price Comparison',
  '/recommendations': 'Recommendations',
  '/analytics': 'Analytics Dashboard',
  '/inflation-monitor': 'Inflation Monitor',
  '/store-optimization': 'Store Optimization',
  '/price-tracker': 'Price Tracker',
  '/alerts': 'Alerts Center',
  '/admin': 'Admin & Data Management',
  '/settings': 'Profile & Settings',
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen bg-paperdim">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={titles[pathname] || 'Basket'} onMenuClick={() => setOpen(true)} />
        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
