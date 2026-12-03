const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    nutritionistId: { type: String, required: true },
    nutritionistName: { type: String, required: true },
    specialty: { type: String, default: 'General Nutrition' },
    preferredDate: { type: String, required: true },
    goalSummary: { type: String, required: true },
    shareLogsConsent: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consultation', consultationSchema);
