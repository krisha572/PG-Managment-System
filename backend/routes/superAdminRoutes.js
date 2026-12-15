import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import {
  protect,
  superAdminOnly,
} from "../middleware/authMiddleware.js";

import User from "../models/User.js";

const router = express.Router();

// Protect all Super Admin routes
router.use(protect, superAdminOnly);

// GET SUPER ADMIN PROFILE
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

// UPDATE SUPER ADMIN PROFILE
router.put("/profile", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
    }

    const existingEmail = await User.findOne({
      email,
      _id: { $ne: req.user._id },
    });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    const admin = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "SuperAdmin",
      },
      {
        $set: { name, email },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email role");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Super Admin account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: admin,
    });
  } catch (error) {
    console.error("UPDATE SUPER ADMIN PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
});

// CHANGE SUPER ADMIN PASSWORD
router.patch("/change-password", async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill all password fields.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    // Find only the logged-in Super Admin account
    const admin = await User.findOne({
      _id: req.user._id,
      role: "SuperAdmin",
    }).select("+password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Super Admin account not found.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("CHANGE SUPER ADMIN PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to change password.",
    });
  }
});

// GET ALL OWNERS
router.get("/owners", async (req, res) => {
  try {
    const search = req.query.search?.trim() || "";

    const filter = {
      role: "Owner",
    };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { pgName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }

    const owners = await User.find(filter)
      .select("name email phone pgName address role isActive createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: owners.length,
      owners,
    });
  } catch (error) {
    console.error("GET OWNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch owners.",
    });
  }
});

// GET SINGLE OWNER DETAILS
router.get("/owners/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    const owner = await User.findOne({
      _id: req.params.id,
      role: "Owner",
    }).select("name email phone pgName address role isActive createdAt");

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
    console.error("GET OWNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch owner details.",
    });
  }
});

// ACTIVATE / DEACTIVATE OWNER
router.patch("/owners/:id/status", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid isActive value is required.",
      });
    }

    const owner = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "Owner",
      },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("name email phone pgName address role isActive");

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Owner ${isActive ? "activated" : "deactivated"} successfully.`,
      owner,
    });
  } catch (error) {
    console.error("UPDATE OWNER STATUS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update owner status.",
    });
  }
});

// DELETE OWNER
router.delete("/owners/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID.",
      });
    }

    const owner = await User.findOneAndDelete({
      _id: req.params.id,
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
    console.error("DELETE OWNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete owner.",
    });
  }
});

export default router;