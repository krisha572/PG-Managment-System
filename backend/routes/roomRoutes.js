import express from "express";
import Room from "../models/Room.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get All Rooms
router.get("/", protect, async (req, res) => {
  try {
    const rooms = await Room.find();
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create Room - Owner Only
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const room = await Room.create(req.body);

    res.status(201).json({
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update Room - Owner Only
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({
      message: "Room updated successfully",
      room,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete Room - Owner Only
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;