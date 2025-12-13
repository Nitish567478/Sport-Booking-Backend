const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    court: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Court",
      required: true,
    },

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      required: true,
    },

    equipment: [
      {
        equipmentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Equipment",
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],

    coach: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coach",
      default: null,
    },

    price: {
      basePrice: { type: Number, default: 0 },
      equipmentFee: { type: Number, default: 0 },
      coachFee: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
