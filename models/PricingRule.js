const mongoose = require('mongoose');
const { Schema } = mongoose;

const PricingRuleSchema = new Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: [
      'timeWindow', 'dayOfWeek', 'courtType', 'fixedSurcharge', 'multiplier', 'holiday',
      'weekend', 'peak', 'indoor'
    ],
    required: true
  },
  payload: Schema.Types.Mixed,
  amount: Number,
  multiplier: Number,
  startHour: Number,
  endHour: Number,

  enabled: { type: Boolean, default: true },
  priority: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', PricingRuleSchema);
