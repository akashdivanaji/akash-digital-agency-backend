const express = require("express");
const VideoFeedback = require("../models/VideoFeedback");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Helper: extract YouTube ID from common URL formats
function extractYouTubeId(url) {
  if (!url) return "";
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return "";
}

// GET /api/video-feedbacks  (public — active only unless ?all=true)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { isActive: true };
    const items = await VideoFeedback.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/video-feedbacks/:id
router.get("/:id", async (req, res) => {
  try {
    const item = await VideoFeedback.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/video-feedbacks  (admin)
router.post("/", protect, async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.sourceType === "youtube") {
      body.youtubeId = extractYouTubeId(body.videoUrl) || body.youtubeId || "";
    }
    const item = await VideoFeedback.create(body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/video-feedbacks/:id  (admin)
router.put("/:id", protect, async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.sourceType === "youtube") {
      body.youtubeId = extractYouTubeId(body.videoUrl) || body.youtubeId || "";
    }
    const item = await VideoFeedback.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/video-feedbacks/:id  (admin)
router.delete("/:id", protect, async (req, res) => {
  try {
    const item = await VideoFeedback.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;