const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "Akash Digital Agency" },
    tagline: { type: String, default: "Digital Marketing & Brand Promotion" },
    logo: { type: String, default: "" }, // Cloudinary URL
    favicon: { type: String, default: "" },
    footerText: { type: String, default: "© 2026 Akash Digital Agency. All rights reserved." },
    footerLinks: [
      {
        label: String,
        url: String,
      },
    ],
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    contact: {
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: String, default: "" },
    },
    homeHero: {
      heading: { type: String, default: "We Grow Brands Digitally" },
      subheading: { type: String, default: "Social media, brand promotions, and full-service digital marketing." },
      ctaText: { type: String, default: "Get a Free Consultation" },
      ctaLink: { type: String, default: "/contact" },
      heroImage: { type: String, default: "" },
    },
    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);