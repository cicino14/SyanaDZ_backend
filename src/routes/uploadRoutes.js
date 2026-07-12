const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/auth')
const { upload } = require('../config/cloudinary')
const { uploadAvatar, uploadRequestPhotos } = require('../controllers/uploadController')

router.post('/avatar', protect, upload.single('avatar'), uploadAvatar)
router.post('/request', protect, upload.array('photos', 3), uploadRequestPhotos)

module.exports = router