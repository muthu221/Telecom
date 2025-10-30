const mongoose = require("mongoose");

const PlanSchema = new mongoose.Schema({
  planName: {
    // ADDED: To uniquely identify the plan in the admin and user views
    type: String,
    trim: true,
    default: "Custom Plan", // Provide a default in case it's not set
  },
  planType: {
    type: String,
    required: true,
    enum: ['prepaid', 'postpaid'],
  },
  price: {
    type: Number,
    required: true,
  },
  dataLimit: {
    // CHANGED: Type must be String to accept both numbers (e.g., "50") and the literal string "Unlimited"
    type: String,
    required: true,
  },
  callLimit: {
    // CHANGED: Type must be String to accept both numbers (e.g., "1000") and the literal string "Unlimited"
    type: String,
    required: true,
  },
  smsLimit: {
    // ADDED: For a complete plan structure, based on updates to the Admin components
    type: Number,
    required: true,
    default: 0,
  },
  validity: {
    type: Number,
    required: true,
  },
}, {
  // ADDED: Ensures Mongoose automatically manages createdAt and updatedAt fields, consistent with existing DB data.
  timestamps: true
});

const Plan = mongoose.model("Plan", PlanSchema);
module.exports = Plan;