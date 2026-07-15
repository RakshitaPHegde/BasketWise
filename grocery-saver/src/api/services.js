import { fetchJson, postJson, putJson, patchJson, deleteJson } from './apiClient.js'

export async function getProducts(search) {
  const params = search ? { params: { search } } : undefined
  const data = await fetchJson('/products', params)
  return (data.products || []).map((product) => ({
    ...product,
    id: product._id || product.id,
    unitPrice: product.basePrice,
  }))
}

export async function getStores() {
  const data = await fetchJson('/stores')
  return data.stores || []
}

export async function optimizeBasket(items, budget, preferredStores) {
  return postJson('/basket/optimize', { items, budget, preferredStores })
}

export async function compareStoreConsolidation(items) {
  return postJson('/stores/consolidation', { items })
}

export async function getRecommendations() {
  return fetchJson('/recommendations')
}

export async function getInflationTrend() {
  return fetchJson('/inflation/trend')
}

export async function getInflationCategory() {
  return fetchJson('/inflation/category')
}

export async function getInflationKpis() {
  return fetchJson('/inflation/kpis')
}

export async function getTrackerItems() {
  return fetchJson('/tracker')
}

export async function addTrackedItem(productId) {
  return postJson('/tracker', { productId })
}

export async function toggleTrackerAlert(productId) {
  return patchJson(`/tracker/${productId}/alert`, {})
}

export async function getAlerts(type) {
  const data = await fetchJson('/alerts', { params: type && type !== 'all' ? { type } : {} })
  return data.alerts || []
}

export async function dismissAlert(id) {
  return deleteJson(`/alerts/${id}`)
}

export async function getAdminCronJobs() {
  return fetchJson('/admin/cron-jobs')
}

export async function getAnalyticsOverview() {
  return fetchJson('/analytics/overview')
}

export async function getAdminProducts() {
  return fetchJson('/admin/products')
}

export async function refreshAdminPipeline() {
  return postJson('/admin/refresh', {})
}

export async function getSettings() {
  return fetchJson('/settings')
}

export async function updateSettings(payload) {
  return putJson('/settings', payload)
}

export async function getPriceComparison(item) {
  return fetchJson('/prices/compare', { params: { item } })
}

export async function getPriceHistory(item, days = 180) {
  return fetchJson('/prices/history', { params: { item, days } })
}
