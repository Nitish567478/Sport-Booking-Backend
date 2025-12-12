// backend/routes/bookings.js
const express = require('express');
const router = express.Router();

const { createBooking } = require('../controllers/bookingController');
const { previewPrice } = require('../controllers/pricingController');

router.post('/preview', previewPrice);
router.post('/', createBooking);

module.exports = router;
