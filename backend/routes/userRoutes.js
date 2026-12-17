import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import PG from "../models/PG.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

const getUserId = (req) => req.user._id || req.user.id;

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ==========================================
// OWNER PROFILE - GET
// GET /api/users/profile
// ==========================================

router.get("/profile", protect, ownerOnly, async (req, res) => {
  try {
    const user = await User.findById(getUserId(req)).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    return res.status(200).json({
      success: true,
      owner: user,
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// OWNER PROFILE - UPDATE
// PUT /api/users/profile
// ==========================================

router.put("/profile", protect, ownerOnly, async (req, res) => {
  try {
    const { name, email, phone, pgName, address } = req.body;
    const userId = getUserId(req);

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || "",
        pgName: pgName || "",
        address: address || "",
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Owner profile updated successfully",
      owner: user,
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// OWNER CHANGE PASSWORD
// PUT /api/users/change-password
// ==========================================

router.put("/change-password", protect, ownerOnly, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(getUserId(req));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENT PROFILE - GET
// GET /api/users/my-profile
// ==========================================

router.get("/my-profile", protect, async (req, res) => {
  try {
    if (req.user.role !== "User") {
      return res.status(403).json({
        success: false,
        message: "Student access only",
      });
    }

    const user = await User.findById(getUserId(req))
      .select("-password")
      .populate("assignedRoom")
      .populate("pg", "pgName address city state");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENT PROFILE - UPDATE
// PUT /api/users/my-profile
// ==========================================

router.put("/my-profile", protect, async (req, res) => {
  try {
    if (req.user.role !== "User") {
      return res.status(403).json({
        success: false,
        message: "Student access only",
      });
    }

    const userId = getUserId(req);
    const { name, email, phone, address } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: userId, role: "User" },
      {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || "",
        address: address || "",
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-password")
      .populate("assignedRoom")
      .populate("pg", "pgName address city state");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENT MY ROOM
// GET /api/users/my-room
// ==========================================

router.get("/my-room", protect, async (req, res) => {
  try {
    if (req.user.role !== "User") {
      return res.status(403).json({
        success: false,
        message: "Student access only",
      });
    }

    const user = await User.findOne({
      _id: getUserId(req),
      role: "User",
    })
      .populate("assignedRoom")
      .populate("pg", "pgName address city state");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      room: user.assignedRoom,
      pg: user.pg,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// OWNER - GET ALL STUDENTS
// GET /api/users
// Owner can see students from all their PGs
// ==========================================

router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const ownerId = getUserId(req);

    // Find all PGs belonging to this Owner
    const ownerPGs = await PG.find({
      owner: ownerId,
    }).select("_id pgName");

    const pgIds = ownerPGs.map((pg) => pg._id);

    if (pgIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        users: [],
      });
    }

    const users = await User.find({
      role: "User",
      pg: { $in: pgIds },
    })
      .select("-password")
      .populate({
        path: "assignedRoom",
        match: {
          pg: { $in: pgIds },
          owner: ownerId,
        },
        select: "roomNumber roomType floor totalBeds occupiedBeds rentPerBed",
      })
      .populate("pg", "pgName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("GET OWNER STUDENTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// OWNER - UPDATE STUDENT
// PUT /api/users/:id
// ==========================================

router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const ownerId = getUserId(req);
    const { name, phone } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Valid student ID is required",
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Student name cannot be empty",
      });
    }

    // Find all PGs owned by the logged-in Owner
    const ownerPGs = await PG.find({
      owner: ownerId,
    }).select("_id");

    const pgIds = ownerPGs.map((pg) => pg._id);

    const student = await User.findOne({
      _id: req.params.id,
      role: "User",
      pg: { $in: pgIds },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found in your PGs",
      });
    }

    if (name !== undefined) student.name = name.trim();
    if (phone !== undefined) student.phone = phone.trim();

    await student.save();

    const updatedStudent = await User.findById(student._id)
      .select("-password")
      .populate("assignedRoom")
      .populate("pg", "pgName");

    return res.status(200).json({
      success: true,
      message: "Student details updated successfully",
      user: updatedStudent,
    });
  } catch (error) {
    console.error("UPDATE OWNER STUDENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;