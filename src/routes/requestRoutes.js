const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/auth')
const {
  createRequest,
  getAvailableRequests,
  getMyRequests,
  acceptRequest,
  completeRequest,
  cancelRequest
} = require('../controllers/requestController')

router.post('/', protect, authorize('client'), createRequest)
router.get('/available', protect, authorize('technician'), getAvailableRequests)
router.get('/my', protect, getMyRequests)
router.patch('/:id/accept', protect, authorize('technician'), acceptRequest)
router.patch('/:id/complete', protect, authorize('technician'), completeRequest)
router.patch('/:id/cancel', protect, authorize('client'), cancelRequest)

module.exports = router