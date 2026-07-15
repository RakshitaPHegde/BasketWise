import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import AppLayout from './components/layout/AppLayout.jsx'

import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import BasketOptimizer from './pages/BasketOptimizer.jsx'
import PriceComparison from './pages/PriceComparison.jsx'
import Recommendations from './pages/Recommendations.jsx'
import AnalyticsDashboard from './pages/AnalyticsDashboard.jsx'
import InflationMonitor from './pages/InflationMonitor.jsx'
import StoreOptimization from './pages/StoreOptimization.jsx'
import PriceTracker from './pages/PriceTracker.jsx'
import AlertsCenter from './pages/AlertsCenter.jsx'
import AdminData from './pages/AdminData.jsx'
import Settings from './pages/Settings.jsx'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="basket-optimizer" element={<BasketOptimizer />} />
        <Route path="price-comparison" element={<PriceComparison />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="inflation-monitor" element={<InflationMonitor />} />
        <Route path="store-optimization" element={<StoreOptimization />} />
        <Route path="price-tracker" element={<PriceTracker />} />
        <Route path="alerts" element={<AlertsCenter />} />
        <Route path="admin" element={<AdminData />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
