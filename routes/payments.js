const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Plan = require("../models/Plan");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payments/create-order  (public — customer starts checkout)
router.post("/create-order", async (req, res) => {
  try {
    const { planId, billingCycle, customerName, customerEmail, customerPhone } = req.body;

    if (!planId || !billingCycle || !customerName || !customerEmail)
      return res.status(400).json({ message: "planId, billingCycle, name, email required" });

    const plan = await Plan.findById(planId);
    if (!plan || !plan.isActive) return res.status(404).json({ message: "Plan not found" });

    const fullAmount = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
    if (!fullAmount || fullAmount <= 0)
      return res.status(400).json({ message: "Plan price not set" });

    const advancePercent = plan.advancePercent || 25;
    const advanceAmount = Math.round((fullAmount * advancePercent) / 100);

    // Razorpay amount is in paise
    const rzpOrder = await razorpay.orders.create({
      amount: advanceAmount * 100,
      currency: plan.currency || "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: { plan: plan.name, billingCycle },
    });

    const order = await Order.create({
      plan: plan._id,
      planName: plan.name,
      billingCycle,
      fullAmount,
      advancePercent,
      advanceAmount,
      customerName,
      customerEmail,
      customerPhone: customerPhone || "",
      razorpayOrderId: rzpOrder.id,
      status: "created",
    });

    res.status(201).json({
      orderId: order._id,
      razorpayOrderId: rzpOrder.id,
      amount: advanceAmount,
      currency: plan.currency || "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
      planName: plan.name,
      fullAmount,
      advancePercent,
      advanceAmount,
    });
  } catch (err) {
    console.log("create-order error:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/payments/verify  (public — called after Razorpay success)
router.post("/verify", async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      order.status = "failed";
      await order.save();
      return res.status(400).json({ message: "Payment verification failed" });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.status = "paid";
    await order.save();

    res.json({ message: "Payment verified", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/payments/orders  (admin — list all orders)
router.get("/orders", protect, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/payments/orders/:id  (admin)
router.delete("/orders/:id", protect, async (req, res) => {
  try {
    const o = await Order.findByIdAndDelete(req.params.id);
    if (!o) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;