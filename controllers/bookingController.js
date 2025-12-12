// backend/controllers/bookingController.js
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const { calculatePriceInternal } = require('./pricingController');

function overlapCondition(start, end) {
  return {
    $or: [
      { startTime: { $lt: end, $gte: start } },
      { endTime: { $gt: start, $lte: end } },
      { startTime: { $lte: start }, endTime: { $gte: end } }
    ]
  };
}

async function isCourtFree(courtId, start, end) {
  const conflict = await Booking.findOne({
    court: courtId,
    status: 'confirmed',
    ...overlapCondition(start, end)
  });
  return !conflict;
}

async function equipmentAvailable(equipmentId, start, end, neededQty) {
  const agg = await Booking.aggregate([
    { $match: { status: 'confirmed', ...overlapCondition(start, end) } },
    { $unwind: '$resources.equipment' },
    { $match: { 'resources.equipment.equipmentId': mongoose.Types.ObjectId(equipmentId) } },
    {
      $group: {
        _id: null,
        reserved: { $sum: '$resources.equipment.quantity' }
      }
    }
  ]);
  const reserved = agg.length ? agg[0].reserved : 0;
  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) return false;
  return (equipment.totalQuantity || 0) - reserved >= (neededQty || 1);
}

async function isCoachFree(coachId, start, end) {
  const conflict = await Booking.findOne({
    'resources.coach': coachId,
    status: 'confirmed',
    ...overlapCondition(start, end)
  });
  if (conflict) return false;
  const coach = await Coach.findById(coachId);
  if (!coach) return false;
  if (Array.isArray(coach.blockedSlots)) {
    for (const slot of coach.blockedSlots) {
      const s = new Date(slot.start);
      const e = new Date(slot.end);
      const noOverlap = e <= start || s >= end;
      if (!noOverlap) return false;
    }
  }
  return true;
}

// POST /api/bookings
async function createBooking(req, res, next) {
  try {
    const { courtId, startTime, endTime, equipment = [], coachId, userId } = req.body;
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (!courtId || !startTime || !endTime) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    // availability checks
    const courtFree = await isCourtFree(courtId, start, end);
    if (!courtFree) return res.status(409).json({ error: 'court_unavailable' });

    for (const sel of equipment) {
      const ok = await equipmentAvailable(sel.equipmentId, start, end, sel.quantity || 1);
      if (!ok) return res.status(409).json({ error: 'equipment_unavailable', equipmentId: sel.equipmentId });
    }

    if (coachId) {
      const coachOk = await isCoachFree(coachId, start, end);
      if (!coachOk) return res.status(409).json({ error: 'coach_unavailable' });
    }

    const pricingBreakdown = await calculatePriceInternal({
      courtId,
      startTime: start,
      endTime: end,
      equipment,
      coachId
    });

    const booking = await Booking.create({
      userId,
      court: courtId,
      startTime: start,
      endTime: end,
      resources: { equipment, coach: coachId || null },
      pricingBreakdown,
      status: 'confirmed'
    });

    return res.status(201).json({ booking });

  } catch (err) {
    console.error('createBooking error:', err && err.stack ? err.stack : err);
    return res.status(500).json({ error: 'booking_failed', message: err.message });
  }
}

module.exports = {
  createBooking,
  isCourtFree,
  equipmentAvailable,
  isCoachFree
};
