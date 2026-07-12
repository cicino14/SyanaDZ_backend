const User = require('../models/User')

// @PATCH /api/technicians/availability
const updateAvailability = async (req, res) => {
  try {
    const { isAvailable, longitude, latitude } = req.body

    const update = { isAvailable }

    if (isAvailable && longitude && latitude) {
      update.location = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      }
      update.locationUpdatedAt = new Date()
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true }
    ).select('-passwordHash')

    res.status(200).json({ success: true, user })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { updateAvailability }