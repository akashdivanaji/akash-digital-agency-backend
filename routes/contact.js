const express = require("express");
const nodemailer = require("nodemailer");
const Contact = require("../models/Contact");
const { protect } = require("../middleware/auth");

const router = express.Router();

// POST /api/contact  (public — contact form)
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ message: "Name, email, and message are required" });

    const contact = await Contact.create({ name, email, phone, subject, message });

    // Send email notification (non-blocking — don't fail the request if email fails)
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT),
        secure: false,
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: process.env.EMAIL_USER,
        subject: `New contact: ${subject || "Website inquiry"}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "-"}\n\n${message}`,
      });
    } catch (mailErr) {
      console.log("Email send failed (saved to DB anyway):", mailErr.message);
    }

    res.status(201).json({ message: "Message received", contact });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/contact  (admin — list submissions)
router.get("/", protect, async (req, res) => {
  try {
    const items = await Contact.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/contact/:id/read  (admin — mark read)
router.put("/:id/read", protect, async (req, res) => {
  try {
    const item = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: "Contact not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/contact/:id  (admin)
router.delete("/:id", protect, async (req, res) => {
  try {
    const item = await Contact.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Contact not found" });
    res.json({ message: "Contact deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;