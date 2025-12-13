const Court = require("../models/Court");
const Equipment = require("../models/Equipment");
const Coach = require("../models/Coach");
const PricingRule = require("../models/PricingRule");

exports.calculatePriceInternal = async ({
  courtId,
  startTime,
  endTime,
  equipment = [],
  coachId,
}) => {
  const court = await Court.findById(courtId);
  if (!court) throw new Error("Court not found");

  const rules = await PricingRule.find({ enabled: true });

  const start = new Date(startTime);
  const day = start.getDay();
  const hour = start.getHours();

  let basePrice = court.basePrice;
  let total = basePrice;

  for (const rule of rules) {
    if (rule.type === "weekend" && (day === 0 || day === 6)) {
      total += rule.amount;
    }

    if (
      rule.type === "peak" &&
      hour >= rule.startHour &&
      hour < rule.endHour
    ) {
      total *= rule.multiplier;
    }

    if (rule.type === "indoor" && court.type === "indoor") {
      total += rule.amount;
    }
  }

  let equipmentFee = 0;
  for (const item of equipment) {
    const eq = await Equipment.findById(item.equipmentId);
    if (eq) {
      equipmentFee += eq.rentalPrice * (item.quantity || 1);
    }
  }

  let coachFee = 0;
  if (coachId) {
    const coach = await Coach.findById(coachId);
    if (coach) coachFee = coach.hourlyRate;
  }

  total += equipmentFee + coachFee;

  return {
    basePrice,
    equipmentFee,
    coachFee,
    total,
  };
};

exports.previewPrice = async (req, res) => {
  try {
    const pricing = await exports.calculatePriceInternal(req.body);
    res.json(pricing);
  } catch (err) {
    res.status(500).json({ error: "Price calculation failed" });
  }
};
