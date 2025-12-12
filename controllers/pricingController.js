// backend/controllers/pricingController.js
const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');

function isBetweenHour(hour, startHour, endHour) {
  return hour >= startHour && hour < endHour;
}

async function calculatePriceInternal({ courtId, startTime, endTime, equipment = [], coachId }) {
  if (!courtId) throw new Error('courtId required');

  const court = await Court.findById(courtId);
  if (!court) throw new Error('Court not found');

  const rules = await PricingRule.find({ enabled: true }).sort({ priority: 1 });

  const start = new Date(startTime);
  const day = start.getDay(); // 0 = Sun, 6 = Sat
  const hour = start.getHours();

  const basePrice = typeof court.basePrice === 'number' ? court.basePrice : 10;
  let subtotal = basePrice;
  const ruleAdjustments = [];

  for (const rule of rules) {
    try {
      // Support both legacy shorthand types and the original system
      switch (rule.type) {
        // shorthand: weekend
        case 'weekend': {
          if (day === 0 || day === 6) {
            const add = rule.amount || (rule.payload && rule.payload.surcharge) || 0;
            subtotal += add;
            ruleAdjustments.push({ ruleName: rule.name, amount: add });
          }
          break;
        }

        // shorthand: peak
        case 'peak': {
          const s = rule.startHour ?? (rule.payload && rule.payload.startHour);
          const e = rule.endHour ?? (rule.payload && rule.payload.endHour);
          const m = rule.multiplier ?? (rule.payload && rule.payload.multiplier);
          if (s != null && e != null && isBetweenHour(hour, s, e)) {
            const before = subtotal;
            subtotal = subtotal * (m || 1);
            ruleAdjustments.push({ ruleName: rule.name, amount: +(subtotal - before).toFixed(2) });
          }
          break;
        }

        // shorthand: indoor
        case 'indoor': {
          if (court.type === 'indoor') {
            const add = rule.amount || (rule.payload && rule.payload.surcharge) || 0;
            subtotal += add;
            ruleAdjustments.push({ ruleName: rule.name, amount: add });
          }
          break;
        }

        // original: dayOfWeek (payload: { days: [0,6], surcharge })
        case 'dayOfWeek': {
          const p = rule.payload || {};
          if (Array.isArray(p.days) && p.days.includes(day)) {
            const add = rule.surcharge ?? p.surcharge ?? rule.amount ?? 0;
            subtotal += add;
            ruleAdjustments.push({ ruleName: rule.name, amount: add });
          }
          break;
        }

        // original: timeWindow (payload: { startHour, endHour, multiplier })
        case 'timeWindow': {
          const p = rule.payload || {};
          const s = rule.startHour ?? p.startHour;
          const e = rule.endHour ?? p.endHour;
          const m = rule.multiplier ?? p.multiplier;
          if (s != null && e != null && isBetweenHour(hour, s, e)) {
            const before = subtotal;
            subtotal = subtotal * (m || 1);
            ruleAdjustments.push({ ruleName: rule.name, amount: +(subtotal - before).toFixed(2) });
          }
          break;
        }

        // original: courtType (payload: { courtType: "indoor", surcharge })
        case 'courtType': {
          const p = rule.payload || {};
          if (p.courtType && p.courtType === court.type) {
            const add = rule.surcharge ?? rule.amount ?? 0;
            subtotal += add;
            ruleAdjustments.push({ ruleName: rule.name, amount: add });
          }
          break;
        }

        // original: fixedSurcharge
        case 'fixedSurcharge': {
          const add = rule.surcharge ?? rule.amount ?? 0;
          subtotal += add;
          ruleAdjustments.push({ ruleName: rule.name, amount: add });
          break;
        }

        // original: multiplier
        case 'multiplier': {
          const m = rule.multiplier ?? rule.payload?.multiplier ?? 1;
          const before = subtotal;
          subtotal = subtotal * m;
          ruleAdjustments.push({ ruleName: rule.name, amount: +(subtotal - before).toFixed(2) });
          break;
        }

        // holiday (payload.dates: ["2025-01-01"], surcharge)
        case 'holiday': {
          const p = rule.payload || {};
          const dates = p.dates || [];
          const iso = start.toISOString().split('T')[0];
          if (dates.includes(iso)) {
            const add = rule.surcharge ?? rule.amount ?? 0;
            subtotal += add;
            ruleAdjustments.push({ ruleName: rule.name, amount: add });
          }
          break;
        }

        default:
          // unknown rule type — skip safely
          break;
      }
    } catch (err) {
      console.warn('Error applying pricing rule', rule.name, err.message || err);
    }
  }

  // Equipment
  let equipmentFee = 0;
  for (const item of equipment || []) {
    const eq = await Equipment.findById(item.equipmentId);
    if (eq) equipmentFee += (eq.rentalPrice || 0) * (item.quantity || 1);
  }

  // Coach
  let coachFee = 0;
  if (coachId) {
    const coach = await Coach.findById(coachId);
    if (coach) coachFee = coach.hourlyRate || 0;
  }

  const total = +(subtotal + equipmentFee + coachFee).toFixed(2);

  return {
    basePrice,
    ruleAdjustments,
    equipmentFee,
    coachFee,
    total
  };
}

async function previewPrice(req, res) {
  console.log('>>> /api/bookings/preview body=', req.body);
  if (!req.body || !req.body.courtId) {
    return res.status(400).json({ error: 'missing_courtId', body: req.body });
  }
  try {
    const result = await calculatePriceInternal(req.body);
    console.log('>>> preview result', result);
    return res.json(result);
  } catch (err) {
    console.error('Preview error:', err && err.stack ? err.stack : err);
    return res.status(500).json({ error: 'price_failed', message: err.message });
  }
}

module.exports = {
  previewPrice,
  calculatePriceInternal
};
