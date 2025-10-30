const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true, unique: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", default: null },
    plan_type: { type: String, default: null },
    start_date: { type: Date, default: null },
    end_date: { type: Date, default: null },
    plan_expired_on: { type: Date, default: null },
    last_known_type: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
