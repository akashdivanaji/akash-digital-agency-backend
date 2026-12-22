const express = require("express");
const CaseStudy = require("../models/CaseStudy");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/case-studies  (public)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { isActive: true };
    const items = await CaseStudy.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/case-studies/:slug
router.get("/:slug", async (req, res) => {
  try {
    const item = await CaseStudy.findOne({ slug: req.params.slug });
    if (!item) return res.status(404).json({ message: "Case study not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/case-studies  (admin)
router.post("/", protect, async (req, res) => {
  try {
    const item = await CaseStudy.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/case-studies/:id  (admin)
router.put("/:id", protect, async (req, res) => {
  try {
    const item = await CaseStudy.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Case study not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/case-studies/:id  (admin)
router.delete("/:id", protect, async (req, res) => {
  try {
    const item = await CaseStudy.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Case study not found" });
    res.json({ message: "Case study deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;