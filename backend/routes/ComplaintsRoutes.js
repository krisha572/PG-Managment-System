import express from "express";
import mongoose from "mongoose";

import Complaint from "../models/Complaint.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import PG from "../models/PG.js";

import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL COMPLAINTS - OWNER (ONLY OWN PG STUDENTS)
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const ownerId = req.user._id;

    const ownerPGs = await PG.find({ owner: ownerId }).select("_id");
    const pgIds = ownerPGs.map((pg) => pg._id);

    const students = await User.find({
      role: "User",
      pg: { $in: pgIds },
    }).select("_id");

    const studentIds = students.map((student) => student._id);

    const complaints = await Complaint.find({
      user: { $in: studentIds },
    })
      .populate({
        path: "user",
        select: "name email assignedRoom pg",
        populate: {
          path: "assignedRoom",
          select: "roomNumber roomType",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE COMPLAINT - USER
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "User") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit complaints",
      });
    }

    const { title, description } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const student = await User.findById(req.user._id).select(
      "name pg role"
    );

    if (!student || !student.pg) {
      return res.status(400).json({
        success: false,
        message: "Student is not assigned to any PG",
      });
    }

    const pg = await PG.findById(student.pg).select("owner");

    if (!pg || !pg.owner) {
      return res.status(400).json({
        success: false,
        message: "PG or PG owner not found",
      });
    }

    const complaint = await Complaint.create({
      user: student._id,
      title: title.trim(),
      description: description.trim(),
    });

    // Notify the owner of the student's PG
    try {
      await Notification.create({
        owner: pg.owner,
        title: "New Complaint Received",
        message: `${student.name || "A resident"} has submitted a new complaint: ${title.trim()}`,
        type: "complaint",
      });
    } catch (notificationError) {
      console.error("Notification error:", notificationError.message);
    }

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET MY COMPLAINTS - USER
router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      complaints,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE COMPLAINT STATUS - OWNER
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved",
    ];

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status",
      });
    }

    const ownerPGs = await PG.find({
      owner: req.user._id,
    }).select("_id");

    const pgIds = ownerPGs.map((pg) => pg._id);

    const students = await User.find({
      role: "User",
      pg: { $in: pgIds },
    }).select("_id");

    const studentIds = students.map((student) => student._id);

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      user: { $in: studentIds },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    complaint.status = status;
    await complaint.save();

    await complaint.populate({
      path: "user",
      select: "name email assignedRoom",
      populate: {
        path: "assignedRoom",
        select: "roomNumber roomType",
      },
    });

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE COMPLAINT - OWNER
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const ownerPGs = await PG.find({
      owner: req.user._id,
    }).select("_id");

    const pgIds = ownerPGs.map((pg) => pg._id);

    const students = await User.find({
      role: "User",
      pg: { $in: pgIds },
    }).select("_id");

    const studentIds = students.map((student) => student._id);

    const complaint = await Complaint.findOneAndDelete({
      _id: req.params.id,
      user: { $in: studentIds },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;