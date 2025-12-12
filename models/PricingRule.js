// backend/models/PricingRule.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const PricingRuleSchema = new Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: [
      // compatibility list (both systems)
      'timeWindow', 'dayOfWeek', 'courtType', 'fixedSurcharge', 'multiplier', 'holiday',
      // shorthand used earlier
      'weekend', 'peak', 'indoor'
    ],
    required: true
  },
  // flexible payload for custom rules (dates, days, etc)
  payload: Schema.Types.Mixed,

  // convenience fields (some rules use these)
  amount: Number,
  multiplier: Number,
  startHour: Number,
  endHour: Number,

  enabled: { type: Boolean, default: true },
  priority: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', PricingRuleSchema);
