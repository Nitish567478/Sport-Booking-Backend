const mongoose = require('mongoose');
const { Schema } = mongoose;

const BookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  court: { type: Schema.Types.ObjectId, ref: 'Court', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  resources: {
    equipment: [
      {
        equipmentId: { type: Schema.Types.ObjectId, ref: 'Equipment' },
        quantity: { type: Number, default: 1 }
      }
    ],
    coach: { type: Schema.Types.ObjectId, ref: 'Coach', required: false }
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'waitlist'],
    default: 'confirmed'
  },
  pricingBreakdown: {
    basePrice: Number,
    equipmentFee: Number,
    coachFee: Number,
    total: Number
  },
  createdAt: { type: Date, default: Date.now }
});

BookingSchema.index({ court: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model('Booking', BookingSchema);
