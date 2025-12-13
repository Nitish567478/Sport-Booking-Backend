const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  deleteBooking,
} = require("../controllers/bookingController");
const { previewPrice } = require("../controllers/pricingController");

router.post("/preview", previewPrice);
router.post("/", createBooking);
router.get("/", getBookings);
router.delete("/:id", deleteBooking);

module.exports = router;
