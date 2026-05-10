const mongoose = require('mongoose')

const scanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['password', 'phishing', 'hash'],
    required: true,
  },
  input: {
    type: String,
    maxlength: 2048,
  },
  result: {
    type: mongoose.Schema.Types.Mixed,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
})

// TTL index: auto-delete scans after 90 days
scanSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 })

module.exports = mongoose.model('Scan', scanSchema)
