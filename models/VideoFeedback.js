const mongoose = require("mongoose");

const videoFeedbackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    customerName: { type: String, default: "" },
    company: { type: String, default: "" },
    description: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, default: 5 },

    // Source: either "cloudinary" (uploaded file) or "youtube" (link)
    sourceType: { type: String, enum: ["cloudinary", "youtube"], default: "youtube" },
    videoUrl: { type: String, default: "" },     // Cloudinary secure_url OR YouTube URL
    youtubeId: { type: String, default: "" },    // extracted YouTube video ID
    thumbnail: { type: String, default: "" },    // Cloudinary image URL (optional — YouTube auto-thumb used if empty)

    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VideoFeedback", videoFeedbackSchema);