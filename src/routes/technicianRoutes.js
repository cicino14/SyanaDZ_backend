const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/auth')
const { updateAvailability } = require('../controllers/technicianController')

router.patch('/availability', protect, authorize('technician'), updateAvailability)

module.exports = router