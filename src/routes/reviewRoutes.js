const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/auth')
const { createReview, getTechnicianReviews } = require('../controllers/reviewController')

router.post('/', protect, authorize('client'), createReview)
router.get('/technician/:id', protect, getTechnicianReviews)

module.exports = router