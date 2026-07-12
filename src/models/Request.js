const mongoose = require('mongoose')

const statusHistorySchema = new mongoose.Schema({
  status: String,
  changedAt: { type: Date, default: Date.now },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: false })

const requestSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  category: {
    type: String,
    enum: ['plomberie', 'electricite', 'climatisation', 'electromenager', 'maconnerie', 'peinture'],
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  photoUrls: {
    type: [String],
    default: []
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  address: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  statusHistory: {
    type: [statusHistorySchema],
    default: []
  },
  price: {
    type: Number,
    default: null
  },
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  scheduledAt: {
    type: Date,
    default: null
  }
}, { timestamps: true })

requestSchema.index({ clientId: 1 })
requestSchema.index({ technicianId: 1 })
requestSchema.index({ status: 1 })
requestSchema.index({ category: 1 })

module.exports = mongoose.model('Request', requestSchema)