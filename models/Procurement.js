const mongoose = require("mongoose");

const ProcurementSchema = new mongoose.Schema({
  produceName: {
    type: String,
    required: true,
    trim: true,
  },
  produceType: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
    trim: true,
  },
  tonnage: {
    type: Number,
    required: true,
    min: 100,
  },
  cost: {
    type: Number,
    required: true,
    min: 10000,
  },
  dealerName: {
    type: String,
    required: true,
    trim: true,
  },
  branch: {
    type: String,
    enum: ["Maganjo", "Matugga"],
    required: true,
  },
  contact: {
    type: String,
    required: true,
    trim: true,
  },
  sellingPrice: {
    type: Number,
    required: true,
    min: 1,
  },
});

module.exports = mongoose.model("Procurement", ProcurementSchema);
