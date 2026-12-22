const express = require("express");
const SiteSettings = require("../models/SiteSettings");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Helper: get or create the single settings document
async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne();
  if (!settings) settings = await SiteSettings.create({});
  return settings;
}

// GET /api/settings  (public — frontend reads name/logo/footer)
router.get("/", async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/settings  (admin — update anything)
router.put("/", protect, async (req, res) => {
  try {
    let settings = await getOrCreateSettings();
    settings = await SiteSettings.findByIdAndUpdate(settings._id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;