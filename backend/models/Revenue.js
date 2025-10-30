const mongoose = require("mongoose");

const revenueSchema = new mongoose.Schema({
  month: {
    type: String, // format: "YYYY-MM"
    required: true,
    unique: true,
  },
  totalRevenue: {
    type: Number,
    required: true,
    default: 0,
  },
});

module.exports = mongoose.model("Revenue", revenueSchema);
