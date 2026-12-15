import express from "express";
import mongoose from "mongoose";

import {
  protect,
  superAdminOnly,
} from "../middleware/authMiddleware.js";

import User from "../models/User.js";

const router = express.Router();

// All routes require Super Admin authentication
router.use(protect, superAdminOnly);

// =====================================
// 1. VERIFY SUPER ADMIN
// =====================================
router.get("/me", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Super Admin verified successfully.",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// =====================================
// 2. GET ALL OWNERS + SEARCH
// =====================================
router.get("/owners", async (req, res) => {
  try {
    const search = req.query.search?.trim();

    const filter = { role: "Owner" };

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { pgName: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const owners = await User.find(filter)
      .select("-password -resetOtpHash -resetOtpExpires -resetOtpAttempts -resetOtpBlockedUntil -resetOtpVerifiedUntil")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: owners.length,
      owners,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch owners.",
      error: error.message,
    });
  }
});

// =====================================
// 3. GET SINGLE OWNER DETAILS
// =====================================
router.get("/owners/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    const owner = await User.findOne({
      _id: id,
      role: "Owner",
    }).select("-password -resetOtpHash -resetOtpExpires -resetOtpAttempts -resetOtpBlockedUntil -resetOtpVerifiedUntil");

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      owner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch owner details.",
      error: error.message,
    });
  }
});

// =====================================
// 4. ACTIVATE / DEACTIVATE OWNER
// =====================================
router.patch("/owners/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const owner = await User.findOneAndUpdate(
      { _id: id, role: "Owner" },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("-password -resetOtpHash -resetOtpExpires -resetOtpAttempts -resetOtpBlockedUntil -resetOtpVerifiedUntil");

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Owner activated successfully."
        : "Owner deactivated successfully.",
      owner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update owner status.",
      error: error.message,
    });
  }
});

// =====================================
// 5. DELETE OWNER
// =====================================
router.delete("/owners/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    const owner = await User.findOneAndDelete({
      _id: id,
      role: "Owner",
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Owner deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete owner.",
      error: error.message,
    });
  }
});

export default router;