const mongoose = require("mongoose");

const SaleSchema = new mongoose.Schema({
  saleType: {
    type: String,
    enum: ["Cash", "Credit"],
    required: true,
  },

  produceName: { type: String, trim: true },
  produceType: { type: String, trim: true },
  tonnage: { type: Number, min: 1 },

  amountPaid: {
    type: Number,
    min: 10000,
    required: function requiredAmountPaid() {
      return this.saleType === "Cash";
    },
  },
  amountDue: {
    type: Number,
    min: 10000,
    required: function requiredAmountDue() {
      return this.saleType === "Credit";
    },
  },

  buyerName: { type: String, trim: true },
  nationalId: {
    type: String,
    uppercase: true,
    trim: true,
    required: function requiredNationalId() {
      return this.saleType === "Credit";
    },
  },
  location: { type: String, trim: true },
  contacts: { type: String, trim: true },

  salesAgentName: { type: String, trim: true },
  dueDate: Date,
  dispatchDate: Date,
  date: Date,
  time: { type: String, trim: true },
});

module.exports = mongoose.model("Sale", SaleSchema);
