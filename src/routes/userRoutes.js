const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/auth')
const { getProfile, updateProfile, updatePassword, getNearbyTechnicians } = require('../controllers/userController')

router.get('/me', protect, getProfile)
router.patch('/me', protect, updateProfile)
router.patch('/me/password', protect, updatePassword)
router.get('/technicians', protect, getNearbyTechnicians)

module.exports = router