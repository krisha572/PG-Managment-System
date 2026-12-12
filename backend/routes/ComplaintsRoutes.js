import express from "express";
import Complaint from "../models/Complaint.js";
import Notification from "../models/Notification.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL COMPLAINTS - OWNER
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate({
        path: "user",
        select: "name email assignedRoom",
        populate: {
          path: "assignedRoom",
          select: "roomNumber",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE COMPLAINT - USER
router.post("/", protect, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      title,
      description,
    });

    // AUTOMATIC OWNER NOTIFICATION
    try {
      await Notification.create({
        title: "New Complaint Received",
        message: `${req.user.name || "A resident"} has submitted a new complaint: ${title}`,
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
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET MY COMPLAINTS - USER
router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE COMPLAINT STATUS - OWNER
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Pending", "In Progress", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status",
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("user", "name email assignedRoom");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE COMPLAINT - OWNER
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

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
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;