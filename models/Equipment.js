const mongoose = require('mongoose');
const { Schema } = mongoose;

const EquipmentSchema = new Schema({
  name: { type: String, required: true },
  totalQuantity: { type: Number, default: 0 },
  rentalPrice: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Equipment', EquipmentSchema);
