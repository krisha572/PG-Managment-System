import express from "express";
import Payment from "../models/Payment.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// USER: GET MY PAYMENTS
router.get("/my", protect, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// OWNER: GET ALL PAYMENTS
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// OWNER: CREATE PAYMENT
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const { user, amount, paymentMethod, status, description } = req.body;

    const payment = await Payment.create({
      user,
      amount,
      paymentMethod,
      status,
      description
    });

    res.status(201).json({
      success: true,
      message: "Payment created successfully",
      payment
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// OWNER: UPDATE PAYMENT
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { user, amount, paymentMethod, status, description, paymentDate } = req.body;

    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { user, amount, paymentMethod, status, description, paymentDate },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      payment
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// OWNER: DELETE PAYMENT
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully"
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;