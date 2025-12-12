const express = require('express');
const { adminAuth } = require('../middleware/auth');
const {
  listCourts,
  createCourt,
  listEquipment,
  createEquipment,
  listCoaches,
  createCoach,
  listPricingRules,
  createPricingRule,
  updatePricingRule
} = require('../controllers/adminController');

const router = express.Router();

// protect all admin routes (placeholder)
router.use(adminAuth);

// courts
router.get('/courts', listCourts);
router.post('/courts', createCourt);

// equipment
router.get('/equipment', listEquipment);
router.post('/equipment', createEquipment);

// coaches
router.get('/coaches', listCoaches);
router.post('/coaches', createCoach);

// pricing rules
router.get('/pricing-rules', listPricingRules);
router.post('/pricing-rules', createPricingRule);
router.put('/pricing-rules/:id', updatePricingRule);

module.exports = router;
