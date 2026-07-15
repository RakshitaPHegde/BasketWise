import Alert from '../models/Alert.js'

// GET /api/alerts?type=inflation
export async function listAlerts(req, res, next) {
  try {
    const { type } = req.query
    const filter = { user: req.user._id, dismissed: false }
    if (type && type !== 'all') filter.type = type

    const alerts = await Alert.find(filter).sort({ createdAt: -1 })
    res.json({
      alerts: alerts.map((a) => ({
        id: a._id,
        type: a.type,
        severity: a.severity,
        message: a.message,
        time: timeAgo(a.createdAt),
      })),
    })
  } catch (err) {
    next(err)
  }
}

// DELETE /api/alerts/:id
export async function dismissAlert(req, res, next) {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { dismissed: true },
      { new: true }
    )
    if (!alert) return res.status(404).json({ message: 'Alert not found' })
    res.json({ id: alert._id, dismissed: true })
  } catch (err) {
    next(err)
  }
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs)
    if (value >= 1) return `${value}${name[0]}${value > 1 ? 's' : ''} ago`
  }
  return 'just now'
}
