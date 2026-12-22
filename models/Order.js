const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
    planName: String,
    billingCycle: { type: String, enum: ["monthly", "yearly"], required: true },
    fullAmount: { type: Number, required: true },
    advancePercent: { type: Number, required: true },
    advanceAmount: { type: Number, required: true },   // what customer pays now (25%)
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, default: "" },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);