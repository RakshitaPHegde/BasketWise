/**
 * Compute a simple moving average over the most recent `windowDays` of price points.
 * @param {Array<{date: Date, price: number}>} points - chronological price history (any order)
 * @param {number} windowDays
 * @returns {number|null}
 */
export function movingAverage(points, windowDays = 30) {
  if (!points.length) return null

  const cutoff = Date.now() - windowDays * 24 * 60 * 60 * 1000
  const inWindow = points.filter((p) => new Date(p.date).getTime() >= cutoff)
  const sample = inWindow.length ? inWindow : points // fall back to all history if window is empty

  const sum = sample.reduce((acc, p) => acc + p.price, 0)
  return Math.round((sum / sample.length) * 100) / 100
}

/**
 * Percent change of current value relative to a baseline average.
 */
export function pctChange(current, baseline) {
  if (!baseline) return 0
  return Math.round(((current - baseline) / baseline) * 1000) / 10 // one decimal place
}
