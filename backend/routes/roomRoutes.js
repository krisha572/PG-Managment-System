import express from "express";
import mongoose from "mongoose";
import Room from "../models/Room.js";
import PG from "../models/PG.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Verify that selected PG belongs to logged-in Owner
const verifyOwnerPG = async (pgId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(pgId)) {
    return null;
  }

  return await PG.findOne({
    _id: pgId,
    owner: ownerId,
  });
};

// GET: Selected PG ke rooms
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId } = req.query;

    if (!pgId) {
      return res.status(400).json({
        message: "Please select a PG.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(403).json({
        message: "PG not found or access denied.",
      });
    }

    const rooms = await Room.find({
      pg: pg._id,
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      pg,
      rooms,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Selected PG mein room create
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const {
      pgId,
      roomNumber,
      roomType,
      floor,
      totalBeds,
      rentPerBed,
    } = req.body;

    if (
      !pgId ||
      !roomNumber?.trim() ||
      !roomType ||
      !floor?.trim() ||
      totalBeds === undefined ||
      rentPerBed === undefined
    ) {
      return res.status(400).json({
        message: "Please fill all required room details.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(403).json({
        message: "PG not found or access denied.",
      });
    }

    const beds = Number(totalBeds);
    const rent = Number(rentPerBed);

    if (!Number.isInteger(beds) || beds < 1 || !Number.isFinite(rent) || rent < 0) {
      return res.status(400).json({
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
        message: "This room number already exists in this PG.",
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// PUT: Update room only inside owner's selected PG
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId, roomNumber, roomType, floor, totalBeds, rentPerBed } =
      req.body;

    if (!pgId || !mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Valid PG and room are required.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(403).json({
        message: "PG not found or access denied.",
      });
    }

    const room = await Room.findOne({
      _id: req.params.id,
      pg: pg._id,
      owner: req.user._id,
    });

    if (!room) {
      return res.status(404).json({
        message: "Room not found in this PG.",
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
        message: "Please enter valid room details.",
      });
    }

    if (beds < room.occupiedBeds) {
      return res.status(400).json({
        message: "Total beds cannot be less than occupied beds.",
      });
    }

    room.roomNumber = roomNumber.trim();
    room.roomType = roomType;
    room.floor = floor.trim();
    room.totalBeds = beds;
    room.rentPerBed = rent;

    await room.save();

    res.json({
      success: true,
      message: "Room updated successfully.",
      room,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This room number already exists in this PG.",
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// DELETE: Delete only room owned by this Owner in selected PG
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId } = req.query;

    if (
      !pgId ||
      !mongoose.Types.ObjectId.isValid(req.params.id)
    ) {
      return res.status(400).json({
        message: "Valid PG and room are required.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(403).json({
        message: "PG not found or access denied.",
      });
    }

    const room = await Room.findOne({
      _id: req.params.id,
      pg: pg._id,
      owner: req.user._id,
    });

    if (!room) {
      return res.status(404).json({
        message: "Room not found in this PG.",
      });
    }

    if (room.occupiedBeds > 0) {
      return res.status(400).json({
        message: "This room has occupied beds. Vacate them before deleting.",
      });
    }

    await room.deleteOne();

    res.json({
      success: true,
      message: "Room deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;