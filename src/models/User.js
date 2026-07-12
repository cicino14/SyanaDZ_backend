const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['client', 'technician', 'admin'],
    required: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  avatarUrl: {
    type: String,
    default: null
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  specialties: {
    type: [String],
    enum: ['plomberie', 'electricite', 'climatisation', 'electromenager', 'maconnerie', 'peinture'],
    default: []
  },
  isAvailable: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  locationUpdatedAt: {
    type: Date,
    default: null
  },
  fcmToken: {
    type: String,
    default: null
  }
}, { timestamps: true })

userSchema.index({ location: '2dsphere' })
userSchema.index({ role: 1 })

module.exports = mongoose.model('User', userSchema)