const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");
const SiteSettings = require("./models/SiteSettings");

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected for seeding...");

    const email = "admin@agency.com";
    const existing = await User.findOne({ email });
    if (existing) {
      console.log("Admin already exists:", email);
    } else {
      await User.create({ name: "Admin", email, password: "admin123", role: "admin" });
      console.log("Admin created → email: admin@agency.com  password: admin123");
    }

    const settings = await SiteSettings.findOne();
    if (!settings) {
      await SiteSettings.create({});
      console.log("Default SiteSettings created");
    } else {
      console.log("SiteSettings already exists");
    }

    await mongoose.disconnect();
    console.log("Seeding done");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

run();