const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },          // e.g. "Social Media Management"
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, default: "General" },              // Social Media, Brand Promotion, Meta Ads, Google Ads
    description: { type: String, default: "" },
    features: [{ type: String }],
    monthlyPrice: { type: Number, default: 0 },                  // full price per month
    yearlyPrice: { type: Number, default: 0 },                   // full price per year
    advancePercent: { type: Number, default: 25 },               // % payable in advance
    currency: { type: String, default: "INR" },
    image: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Plan", planSchema);