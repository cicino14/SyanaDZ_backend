const Notification = require('../models/Notification')

// @GET /api/notifications — Voir ses notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false
    })

    res.status(200).json({ success: true, unreadCount, count: notifications.length, notifications })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/notifications/:id/read — Marquer une notification comme lue
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification introuvable' })
    }

    res.status(200).json({ success: true, notification })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/notifications/read-all — Tout marquer comme lu
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    )

    res.status(200).json({ success: true, message: 'Toutes les notifications marquées comme lues' })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { getMyNotifications, markAsRead, markAllAsRead }