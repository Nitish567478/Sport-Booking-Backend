const mongoose = require('mongoose');
const { Schema } = mongoose;

const CoachSchema = new Schema({
  name: { type: String, required: true },
  hourlyRate: { type: Number, default: 20 },
  blockedSlots: [
    {
      start: Date,
      end: Date
    }
  ],
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Coach', CoachSchema);
