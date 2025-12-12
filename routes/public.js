const express = require('express');
const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');

const router = express.Router();

// GET /api/public/courts
router.get('/courts', async (req, res, next) => {
  try {
    const courts = await Court.find({ active: true });
    res.json(courts);
  } catch (err) { next(err); }
});

// GET /api/public/equipment
router.get('/equipment', async (req, res, next) => {
  try {
    const equipment = await Equipment.find({ active: true });
    res.json(equipment);
  } catch (err) { next(err); }
});

// GET /api/public/coaches
router.get('/coaches', async (req, res, next) => {
  try {
    const coaches = await Coach.find({ active: true });
    res.json(coaches);
  } catch (err) { next(err); }
});

module.exports = router;
