// Mock data shaped exactly like what the Express/PostgreSQL API would return.
// Swap the fetch calls in each page for real axios calls to /api/... once the backend is live.

export const kpis = {
  totalSavings: 8460,
  savingsChangePct: 18.4,
  itemsTracked: 54,
  activeAlerts: 6,
  storesCompared: 7,
  currentBasketCost: 2850,
  singleStoreCost: 3200,
}

export const monthlySpendTrend = [
  { month: 'Feb', spend: 3900, savings: 520 },
  { month: 'Mar', spend: 3700, savings: 640 },
  { month: 'Apr', spend: 3550, savings: 710 },
  { month: 'May', spend: 3300, savings: 880 },
  { month: 'Jun', spend: 3100, savings: 990 },
  { month: 'Jul', spend: 2850, savings: 1120 },
]

export const buyNow = [
  { item: 'Eggs (12 pack)', change: -12, store: 'Dmart', reason: 'Price fell below 90-day average' },
  { item: 'Sunflower Oil (1L)', change: -9, store: 'BigBasket', reason: 'Seasonal dip detected' },
  { item: 'Basmati Rice (5kg)', change: -7, store: 'Reliance Smart', reason: '3-week low' },
]

export const buyLater = [
  { item: 'Tomatoes (1kg)', change: 5, store: 'Dmart', reason: 'Expected drop after harvest week' },
  { item: 'Onions (1kg)', change: 4, store: 'BigBasket', reason: 'Prices historically ease by month-end' },
]

export const basketCatalog = [
  { id: 1, name: 'Milk (1L)', brand: 'Brand A', unitPrice: 58 },
  { id: 2, name: 'Rice (5kg)', brand: 'India Gate', unitPrice: 520 },
  { id: 3, name: 'Eggs (12 pack)', brand: 'Farm Fresh', unitPrice: 84 },
  { id: 4, name: 'Sunflower Oil (1L)', brand: 'Fortune', unitPrice: 168 },
  { id: 5, name: 'Wheat Flour (5kg)', brand: 'Aashirvaad', unitPrice: 245 },
  { id: 6, name: 'Tomatoes (1kg)', brand: 'Fresh Produce', unitPrice: 42 },
  { id: 7, name: 'Onions (1kg)', brand: 'Fresh Produce', unitPrice: 36 },
  { id: 8, name: 'Toor Dal (1kg)', brand: 'Tata Sampann', unitPrice: 158 },
]

export const substitutions = [
  { from: 'Milk — Brand A', to: 'Milk — Brand B', delta: -10, store: 'Dmart' },
  { from: 'Rice — India Gate (Reliance)', to: 'Rice — India Gate (Store X)', delta: -22, store: 'Store X' },
  { from: 'Sunflower Oil — Fortune', to: 'Sunflower Oil — Freedom', delta: -14, store: 'BigBasket' },
]

export const storesList = ['Dmart', 'Reliance Smart', 'BigBasket', 'More Retail', 'JioMart', 'Nature\u2019s Basket', 'Star Bazaar']

export const priceComparisonTable = (itemName = 'Milk (1L)') => ([
  { store: 'Dmart', price: 52, delta: -3 },
  { store: 'Reliance Smart', price: 55, delta: 0 },
  { store: 'BigBasket', price: 58, delta: 2 },
  { store: 'More Retail', price: 57, delta: 1 },
  { store: 'JioMart', price: 54, delta: -1 },
])

export const priceHistory = [
  { date: 'Jan', price: 50 },
  { date: 'Feb', price: 51 },
  { date: 'Mar', price: 53 },
  { date: 'Apr', price: 52 },
  { date: 'May', price: 55 },
  { date: 'Jun', price: 54 },
  { date: 'Jul', price: 52 },
]

export const inflationTrend = [
  { month: 'Feb', inflation: 3.2 },
  { month: 'Mar', inflation: 3.8 },
  { month: 'Apr', inflation: 4.5 },
  { month: 'May', inflation: 5.9 },
  { month: 'Jun', inflation: 6.4 },
  { month: 'Jul', inflation: 5.1 },
]

export const categoryInflation = [
  { category: 'Grains', inflation: 4.2 },
  { category: 'Dairy', inflation: 2.8 },
  { category: 'Produce', inflation: 9.6 },
  { category: 'Oils', inflation: 6.1 },
  { category: 'Pulses', inflation: 3.4 },
  { category: 'Snacks', inflation: 1.9 },
]

export const inflationKpis = {
  highestRising: { name: 'Tomatoes', pct: 14.2 },
  mostStable: { name: 'Toor Dal', pct: 0.6 },
}

export const storeConsolidation = {
  singleStoreCost: 3200,
  multiStoreCost: 2850,
  savings: 350,
  breakdown: [
    { store: 'Dmart', items: 6, cost: 1240 },
    { store: 'BigBasket', items: 4, cost: 860 },
    { store: 'Reliance Smart', items: 3, cost: 750 },
  ],
}

export const trackedItems = [
  { id: 1, name: 'Milk (1L)', current: 52, avg: 48, alert: 'Active' },
  { id: 2, name: 'Rice (5kg)', current: 498, avg: 520, alert: 'Off' },
  { id: 3, name: 'Eggs (12 pack)', current: 84, avg: 92, alert: 'Active' },
  { id: 4, name: 'Tomatoes (1kg)', current: 46, avg: 40, alert: 'Active' },
  { id: 5, name: 'Sunflower Oil (1L)', current: 158, avg: 168, alert: 'Off' },
]

export const storePerformance = [
  { store: 'Dmart', avgSavingsPct: 9.2 },
  { store: 'BigBasket', avgSavingsPct: 6.5 },
  { store: 'Reliance Smart', avgSavingsPct: 5.1 },
  { store: 'JioMart', avgSavingsPct: 7.8 },
  { store: 'More Retail', avgSavingsPct: 4.3 },
]

export const categorySpending = [
  { name: 'Grains', value: 820 },
  { name: 'Dairy', value: 460 },
  { name: 'Produce', value: 610 },
  { name: 'Oils', value: 380 },
  { name: 'Pulses', value: 340 },
  { name: 'Snacks', value: 240 },
]

export const priceVolatility = [
  { item: 'Tomatoes', volatility: 22 },
  { item: 'Onions', volatility: 18 },
  { item: 'Eggs', volatility: 11 },
  { item: 'Milk', volatility: 4 },
  { item: 'Rice', volatility: 6 },
]

export const alerts = [
  { id: 1, type: 'inflation', message: 'Rice increased 15% at Reliance Smart', severity: 'high', time: '2h ago' },
  { id: 2, type: 'budget', message: 'Basket exceeds budget by \u20b9300', severity: 'high', time: '5h ago' },
  { id: 3, type: 'price-drop', message: 'Eggs dropped 12% at Dmart', severity: 'good', time: '1d ago' },
  { id: 4, type: 'inflation', message: 'Tomatoes up 9% across 3 stores', severity: 'medium', time: '1d ago' },
  { id: 5, type: 'price-drop', message: 'Sunflower Oil dropped 9% at BigBasket', severity: 'good', time: '2d ago' },
]

export const cronJobs = [
  { id: 1, name: 'price-scrape-daily', schedule: '0 3 * * *', lastRun: '2026-07-06 03:00', status: 'Success' },
  { id: 2, name: 'moving-average-recompute', schedule: '15 3 * * *', lastRun: '2026-07-06 03:15', status: 'Success' },
  { id: 3, name: 'inflation-spike-detect', schedule: '30 3 * * *', lastRun: '2026-07-06 03:30', status: 'Success' },
  { id: 4, name: 'alert-dispatch', schedule: '0 7 * * *', lastRun: '2026-07-06 07:00', status: 'Failed' },
]

export const trackedProductsAdmin = [
  { id: 1, name: 'Milk (1L)', stores: 5, lastUpdated: '2026-07-06 03:12' },
  { id: 2, name: 'Rice (5kg)', stores: 4, lastUpdated: '2026-07-06 03:12' },
  { id: 3, name: 'Eggs (12 pack)', stores: 5, lastUpdated: '2026-07-06 03:13' },
  { id: 4, name: 'Tomatoes (1kg)', stores: 6, lastUpdated: '2026-07-06 03:13' },
]

export const testimonials = [
  { name: 'Ananya R.', role: 'Home budgeter', quote: 'Cut my monthly grocery bill without changing what I actually buy.' },
  { name: 'Karthik S.', role: 'Family of 4', quote: 'The buy-now/buy-later calls have saved us real money on produce.' },
  { name: 'Meera P.', role: 'Freelancer', quote: 'Store consolidation math finally answers "is it worth the extra stop?"' },
]
