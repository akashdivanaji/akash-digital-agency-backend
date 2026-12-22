
const express = require("express");
const mongoose = require("mongoose");

const Testimonial = require("../models/Testimonial");
const { protect } = require("../middleware/auth");

const router = express.Router();

// ==========================================
// ALLOWED TESTIMONIAL FIELDS
// ==========================================

const getAllowedFields = (body) => {
  const allowed = [
    "name",
    "role",
    "company",
    "message",
    "rating",
    "photo",
    "order",
    "isActive",
  ];

  const data = {};

  allowed.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  });

  return data;
};

// ==========================================
// GET TESTIMONIALS
// ==========================================

// Public: active testimonials only
// Admin: all testimonials with ?all=true and valid token

router.get(
  "/",
  (req, res, next) => {
    if (req.query.all === "true") {
      return protect(req, res, next);
    }

    next();
  },
  async (req, res) => {
    try {
      const filter =
        req.query.all === "true"
          ? {}
          : { isActive: true };

      const items = await Testimonial.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .lean();

      return res.status(200).json(items);
    } catch (err) {
      console.error("Get testimonials error:", err);

      return res.status(500).json({
        success: false,
        message: "Unable to load testimonials",
      });
    }
  }
);

// ==========================================
// CREATE TESTIMONIAL
// ==========================================

router.post("/", protect, async (req, res) => {
  try {
    const data = getAllowedFields(req.body);

    if (!data.name || !String(data.name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required",
      });
    }

    if (!data.message || !String(data.message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Testimonial message is required",
      });
    }

    const item = await Testimonial.create(data);

    return res.status(201).json({
      success: true,
      message: "Testimonial created successfully",
      testimonial: item,
    });
  } catch (err) {
    console.error("Create testimonial error:", err);

    return res.status(400).json({
      success: false,
      message: err.message || "Unable to create testimonial",
    });
  }
});

// ==========================================
// UPDATE TESTIMONIAL
// ==========================================

router.put("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const data = getAllowedFields(req.body);

    const item = await Testimonial.findByIdAndUpdate(
      id,
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimonial updated successfully",
      testimonial: item,
    });
  } catch (err) {
    console.error("Update testimonial error:", err);

    return res.status(400).json({
      success: false,
      message: err.message || "Unable to update testimonial",
    });
  }
});

// ==========================================
// DELETE TESTIMONIAL
// ==========================================

router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const item = await Testimonial.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (err) {
    console.error("Delete testimonial error:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to delete testimonial",
    });
  }
});

module.exports = router;
