const User = require('../models/User')
const bcrypt = require('bcryptjs')

// @GET /api/users/me — Voir son profil
const getProfile = async (req, res) => {
  res.status(200).json({ success: true, user: req.user })
}

// @PATCH /api/users/me — Modifier son profil
const updateProfile = async (req, res) => {
  try {
    const { fullName, email, specialties, fcmToken } = req.body

    const allowedUpdates = {}
    if (fullName) allowedUpdates.fullName = fullName
    if (email) allowedUpdates.email = email
    if (fcmToken) allowedUpdates.fcmToken = fcmToken
    if (specialties && req.user.role === 'technician') {
      allowedUpdates.specialties = specialties
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      allowedUpdates,
      { new: true, runValidators: true }
    ).select('-passwordHash')

    res.status(200).json({ success: true, user })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @PATCH /api/users/me/password — Changer son mot de passe
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Les deux mots de passe sont requis' })
    }

    const user = await User.findById(req.user._id)
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash)

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Mot de passe actuel incorrect' })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12)
    await user.save()

    res.status(200).json({ success: true, message: 'Mot de passe mis à jour' })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @GET /api/users/technicians — Chercher les techniciens proches
const getNearbyTechnicians = async (req, res) => {
  try {
    const { longitude, latitude, category, maxDistance = 10000 } = req.query

    if (!longitude || !latitude) {
      return res.status(400).json({ success: false, message: 'longitude et latitude requis' })
    }

    const filter = {
      role: 'technician',
      isVerified: true,
      isAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }

    if (category) filter.specialties = { $in: [category] }

    const technicians = await User.find(filter)
      .select('fullName rating specialties avatarUrl locationUpdatedAt')
      .limit(20)

    res.status(200).json({ success: true, count: technicians.length, technicians })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { getProfile, updateProfile, updatePassword, getNearbyTechnicians }