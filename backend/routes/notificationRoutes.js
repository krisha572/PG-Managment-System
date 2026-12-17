import express from "express";
import mongoose from "mongoose";

import Notification from "../models/Notification.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL NOTIFICATIONS - LOGGED-IN OWNER
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const notifications = await Notification.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE NOTIFICATION - OWNER
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const { title, message, type } = req.body;

    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const notification = await Notification.create({
      owner: req.user._id,
      title: title.trim(),
      message: message.trim(),
      type: type || "system",
    });

    res.status(201).json({
      success: true,
      message: "Notification created successfully",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// MARK ALL NOTIFICATIONS AS READ
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        owner: req.user._id,
        read: false,
      },
      {
        $set: { read: true },
      }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Support both frontend route names
router.put("/read-all", protect, ownerOnly, markAllRead);
router.put("/mark-all-read", protect, ownerOnly, markAllRead);

// MARK SINGLE NOTIFICATION AS READ
router.put("/:id/read", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      {
        $set: { read: true },
      },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE NOTIFICATION - OWNER
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;