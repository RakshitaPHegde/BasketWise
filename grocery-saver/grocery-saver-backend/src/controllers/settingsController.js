// GET /api/settings
export async function getSettings(req, res) {
  res.json({ settings: req.user.toSafeJSON() })
}

// PUT /api/settings
export async function updateSettings(req, res, next) {
  try {
    const { monthlyBudget, preferredStores, currency, notifications } = req.body

    if (monthlyBudget !== undefined) req.user.monthlyBudget = monthlyBudget
    if (preferredStores !== undefined) req.user.preferredStores = preferredStores
    if (currency !== undefined) req.user.currency = currency
    if (notifications !== undefined) req.user.notifications = { ...req.user.notifications.toObject(), ...notifications }

    await req.user.save()
    res.json({ settings: req.user.toSafeJSON() })
  } catch (err) {
    next(err)
  }
}
