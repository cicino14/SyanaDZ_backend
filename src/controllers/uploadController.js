const { uploadToCloudinary } = require('../config/cloudinary')

// @POST /api/upload/avatar — Upload photo de profil
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Aucune image fournie' })
    }

    const result = await uploadToCloudinary(req.file.buffer, 'saintedz/avatars')

    // Mettre à jour l'avatar dans la base
    const User = require('../models/User')
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatarUrl: result.secure_url },
      { new: true }
    ).select('-passwordHash')

    res.status(200).json({ success: true, avatarUrl: result.secure_url, user })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// @POST /api/upload/request — Upload photos d'une demande
const uploadRequestPhotos = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucune image fournie' })
    }

    const uploadPromises = req.files.map(file =>
      uploadToCloudinary(file.buffer, 'saintedz/requests')
    )

    const results = await Promise.all(uploadPromises)
    const photoUrls = results.map(r => r.secure_url)

    res.status(200).json({ success: true, photoUrls })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { uploadAvatar, uploadRequestPhotos }