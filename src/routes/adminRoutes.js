const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middlewares/auth')
const {
  getAllTechnicians,
  verifyTechnician,
  getAllUsers,
  deleteUser,
  getAllRequests,
  getStats
} = require('../controllers/adminController')

router.use(protect, authorize('admin'))

router.get('/stats', getStats)
router.get('/users', getAllUsers)
router.delete('/users/:id', deleteUser)
router.get('/technicians', getAllTechnicians)
router.patch('/technicians/:id/verify', verifyTechnician)
router.get('/requests', getAllRequests)

module.exports = router