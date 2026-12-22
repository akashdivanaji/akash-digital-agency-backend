
const mongoose = require("mongoose");

// ==========================================
// TESTIMONIAL SCHEMA
// ==========================================

const testimonialSchema = new mongoose.Schema(
  {
    // Customer name
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    // Customer role
    role: {
      type: String,
      default: "",
      trim: true,
      maxlength: [100, "Role cannot exceed 100 characters"],
    },

    // Company name
    company: {
      type: String,
      default: "",
      trim: true,
      maxlength: [150, "Company name cannot exceed 150 characters"],
    },

    // Testimonial message
    message: {
      type: String,
      required: [true, "Testimonial message is required"],
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
    },

    // Customer rating
    rating: {
      type: Number,
      default: 5,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number",
      },
    },

    // Customer photo URL
    photo: {
      type: String,
      default: "",
      trim: true,
    },

    // Display order
    order: {
      type: Number,
      default: 0,
      min: [0, "Order cannot be negative"],
    },

    // Visibility status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// DATABASE INDEX
// ==========================================

testimonialSchema.index({
  isActive: 1,
  order: 1,
  createdAt: -1,
});

// ==========================================
// EXPORT MODEL
// ==========================================

module.exports = mongoose.model(
  "Testimonial",
  testimonialSchema
);
