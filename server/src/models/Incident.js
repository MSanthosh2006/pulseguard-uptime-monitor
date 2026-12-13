const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['OPEN', 'RESOLVED'],
      default: 'OPEN',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: null,
    },
    cause: {
      type: String,
      required: true,
    },
    resolutionNotes: {
      type: String,
      default: '',
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', incidentSchema);
