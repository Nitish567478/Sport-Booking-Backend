// backend/seed/seed.js
require('dotenv').config();
const mongoose = require('mongoose');

const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');

async function seed() {
  try {
    console.log('Connecting to Mongo...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('Clearing old data...');
    await Court.deleteMany({});
    await Equipment.deleteMany({});
    await Coach.deleteMany({});
    await PricingRule.deleteMany({});

    console.log('Inserting courts...');
    await Court.insertMany([
      { name: 'Indoor Court 1', type: 'indoor', basePrice: 30 },
      { name: 'Indoor Court 2', type: 'indoor', basePrice: 30 },
      { name: 'Outdoor Court 1', type: 'outdoor', basePrice: 20 },
      { name: 'Outdoor Court 2', type: 'outdoor', basePrice: 20 }
    ]);

    console.log('Inserting equipment...');
    await Equipment.insertMany([
      { name: 'Racket', rentalPrice: 5, totalQuantity: 20 },
      { name: 'Shoes', rentalPrice: 3, totalQuantity: 15 }
    ]);

    console.log('Inserting coaches...');
    await Coach.insertMany([
      { name: 'Coach A', hourlyRate: 25, blockedSlots: [] },
      { name: 'Coach B', hourlyRate: 30, blockedSlots: [] },
      { name: 'Coach C', hourlyRate: 35, blockedSlots: [] },
    ]);

    console.log('Inserting pricing rules...');
    await PricingRule.insertMany([
      // shorthand weekend
      { name: 'Weekend Surcharge', type: 'weekend', amount: 10, enabled: true, priority: 1 },

      // shorthand peak
      { name: 'Peak Multiplier', type: 'peak', startHour: 18, endHour: 21, multiplier: 1.5, enabled: true, priority: 2 },

      // shorthand indoor
      { name: 'Indoor Premium', type: 'indoor', amount: 5, enabled: true, priority: 3 },

      // original dayOfWeek (example)
      { name: 'Weekend (dayOfWeek)', type: 'dayOfWeek', payload: { days: [0,6], surcharge: 8 }, enabled: false },

      // original timeWindow
      { name: 'Evening Surcharge (timeWindow)', type: 'timeWindow', payload: { startHour: 17, endHour: 20, multiplier: 1.2 }, enabled: false },

      // original courtType
      { name: 'Outdoor Discount', type: 'courtType', payload: { courtType: 'outdoor', surcharge: -2 }, enabled: false }
    ]);

    console.log('Seeding complete!');
    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
