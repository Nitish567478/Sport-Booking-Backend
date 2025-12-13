require("dotenv").config();
const mongoose = require("mongoose");

const Court = require("../models/Court");
const Equipment = require("../models/Equipment");
const Coach = require("../models/Coach");
const PricingRule = require("../models/PricingRule");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  await Promise.all([
    Court.deleteMany({}),
    Equipment.deleteMany({}),
    Coach.deleteMany({}),
    PricingRule.deleteMany({}),
  ]);

  // Courts
  await Court.insertMany([
    { name: "Court A", type: "indoor", basePrice: 20 },
    { name: "Court B", type: "indoor", basePrice: 20 },
    { name: "Court C", type: "outdoor", basePrice: 15 },
    { name: "Court D", type: "outdoor", basePrice: 15 },
  ]);

  // Equipment
  await Equipment.insertMany([
    { name: "Racket", rentalPrice: 5, totalQuantity: 10 },
    { name: "Shoes", rentalPrice: 7, totalQuantity: 6 },
  ]);

  // Coaches
  await Coach.insertMany([
    { name: "Coach John", hourlyRate: 30 },
    { name: "Coach Mary", hourlyRate: 25 },
    { name: "Coach Alex", hourlyRate: 28 },
  ]);

  // Pricing Rules
  await PricingRule.insertMany([
    {
      name: "Weekend Surcharge",
      type: "dayOfWeek",
      payload: { days: [0, 6] },
      surcharge: 5,
      enabled: true,
    },
    {
      name: "Peak Hour",
      type: "timeWindow",
      payload: { startHour: 18, endHour: 21 },
      multiplier: 1.5,
      enabled: true,
    },
    {
      name: "Indoor Premium",
      type: "courtType",
      payload: { type: "indoor" },
      surcharge: 5,
      enabled: true,
    },
  ]);

  console.log("Seeding complete");
  process.exit();
}

seed();
