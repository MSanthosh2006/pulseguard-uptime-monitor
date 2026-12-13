const mongoose = require('mongoose');

const pingLogSchema = new mongoose.Schema({
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
    index: true,
  },
  statusCode: {
    type: Number,
    default: null,
  },
  responseTimeMs: {
    type: Number,
    required: true,
  },
  isUp: {
    type: Boolean,
    required: true,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  checkedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('PingLog', pingLogSchema);
