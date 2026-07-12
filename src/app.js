const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const path = require('path')

const authRoutes = require('./routes/authRoutes')
const requestRoutes = require('./routes/requestRoutes')
const technicianRoutes = require('./routes/technicianRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const userRoutes = require('./routes/userRoutes')
const adminRoutes = require('./routes/adminRoutes')
const uploadRoutes = require('./routes/uploadRoutes')

const app = express()

// Admin panel AVANT helmet — pas de restrictions CSP
app.use('/admin', express.static(path.join(__dirname, '../admin')))

// Middlewares
app.use(helmet())
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(morgan('dev'))
app.use(express.json())

// Routes API
app.use('/api/auth', authRoutes)
app.use('/api/requests', requestRoutes)
app.use('/api/technicians', technicianRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/users', userRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/upload', uploadRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'صيانة DZ API is running' })
})

module.exports = app