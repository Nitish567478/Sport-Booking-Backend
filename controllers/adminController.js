const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');

// Courts
async function listCourts(req, res, next) {
  try {
    const courts = await Court.find();
    res.json(courts);
  } catch (err) { next(err); }
}

async function createCourt(req, res, next) {
  try {
    const court = await Court.create(req.body);
    res.status(201).json(court);
  } catch (err) { next(err); }
}

// Equipment
async function listEquipment(req, res, next) {
  try {
    const equipment = await Equipment.find();
    res.json(equipment);
  } catch (err) { next(err); }
}

async function createEquipment(req, res, next) {
  try {
    const equipment = await Equipment.create(req.body);
    res.status(201).json(equipment);
  } catch (err) { next(err); }
}

// Coaches
async function listCoaches(req, res, next) {
  try {
    const coaches = await Coach.find();
    res.json(coaches);
  } catch (err) { next(err); }
}

async function createCoach(req, res, next) {
  try {
    const coach = await Coach.create(req.body);
    res.status(201).json(coach);
  } catch (err) { next(err); }
}

// Pricing rules
async function listPricingRules(req, res, next) {
  try {
    const rules = await PricingRule.find();
    res.json(rules);
  } catch (err) { next(err); }
}

async function createPricingRule(req, res, next) {
  try {
    const rule = await PricingRule.create(req.body);
    res.status(201).json(rule);
  } catch (err) { next(err); }
}

async function updatePricingRule(req, res, next) {
  try {
    const rule = await PricingRule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(rule);
  } catch (err) { next(err); }
}

module.exports = {
  listCourts,
  createCourt,
  listEquipment,
  createEquipment,
  listCoaches,
  createCoach,
  listPricingRules,
  createPricingRule,
  updatePricingRule
};
