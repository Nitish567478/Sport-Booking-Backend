const Booking = require("../models/Booking");
const { calculatePriceInternal } = require("./pricingController");

exports.createBooking = async (req, res) => {
  try {
    const { courtId, startTime, endTime, equipment, coachId } = req.body;

    const existing = await Booking.findOne({
      court: courtId,
      $or: [
        {
          startTime: { $lt: new Date(endTime) },
          endTime: { $gt: new Date(startTime) },
        },
      ],
    });

    if (existing) {
      return res.status(409).json({ error: "Slot already booked" });
    }

    const pricing = await calculatePriceInternal({
      courtId,
      startTime,
      endTime,
      equipment,
      coachId,
    });

    const booking = await Booking.create({
      court: courtId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      equipment: equipment || [],
      coach: coachId || null,
      price: {
        basePrice: pricing.basePrice,
        equipmentFee: pricing.equipmentFee,
        coachFee: pricing.coachFee,
        total: pricing.total,
      },
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error("Create booking error:", err);
    res.status(500).json({ error: "Booking failed" });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("court", "name type")
      .populate("equipment.equipmentId", "name")
      .populate("coach", "name")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error("Get bookings error:", err);
    res.status(500).json({ error: "Failed to load bookings" });
  }
};


exports.deleteBooking = async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error("Delete booking error:", err);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
};
