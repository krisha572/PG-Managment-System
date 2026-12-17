import express from "express";
import mongoose from "mongoose";

import Room from "../models/Room.js";
import PG from "../models/PG.js";

import {
  protect,
  ownerOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// GET: Owner ke sabhi PG ke rooms
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const rooms = await Room.find({
      owner: req.user._id,
    })
      .populate("pg", "pgName address")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST: Owner ke pehle PG mein room create
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const {
      roomNumber,
      roomType,
      floor,
      totalBeds,
      rentPerBed,
    } = req.body;

    if (
      !roomNumber?.trim() ||
      !roomType ||
      !floor?.trim() ||
      totalBeds === undefined ||
      rentPerBed === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required room details.",
      });
    }

    // Owner ka pehla PG automatically select hoga
    const pg = await PG.findOne({
      owner: req.user._id,
    }).sort({ createdAt: 1 });

    if (!pg) {
      return res.status(400).json({
        success: false,
        message: "Please create a PG before adding rooms.",
      });
    }

    const beds = Number(totalBeds);
    const rent = Number(rentPerBed);

    if (
      !Number.isInteger(beds) ||
      beds < 1 ||
      !Number.isFinite(rent) ||
      rent < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid bed count and rent.",
      });
    }

    const room = await Room.create({
      owner: req.user._id,
      pg: pg._id,
      roomNumber: roomNumber.trim(),
      roomType,
      floor: floor.trim(),
      totalBeds: beds,
      occupiedBeds: 0,
      rentPerBed: rent,
    });

    res.status(201).json({
      success: true,
      message: "Room added successfully.",
      room,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This room number already exists in this PG.",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// PUT: Update Owner ka room
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const {
      roomNumber,
      roomType,
      floor,
      totalBeds,
      rentPerBed,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID.",
      });
    }

    const room = await Room.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found or access denied.",
      });
    }

    const beds = Number(totalBeds);
    const rent = Number(rentPerBed);

    if (
      !roomNumber?.trim() ||
      !roomType ||
      !floor?.trim() ||
      !Number.isInteger(beds) ||
      beds < 1 ||
      !Number.isFinite(rent) ||
      rent < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid room details.",
      });
    }

    if (beds < room.occupiedBeds) {
      return res.status(400).json({
        success: false,
        message: "Total beds cannot be less than occupied beds.",
      });
    }

    room.roomNumber = roomNumber.trim();
    room.roomType = roomType;
    room.floor = floor.trim();
    room.totalBeds = beds;
    room.rentPerBed = rent;

    await room.save();

    res.status(200).json({
      success: true,
      message: "Room updated successfully.",
      room,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This room number already exists in this PG.",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE: Delete Owner ka room
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID.",
      });
    }

    const room = await Room.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found or access denied.",
      });
    }

    if (room.occupiedBeds > 0) {
      return res.status(400).json({
        success: false,
        message: "This room has occupied beds. Vacate them before deleting.",
      });
    }

    await room.deleteOne();

    res.status(200).json({
      success: true,
      message: "Room deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;