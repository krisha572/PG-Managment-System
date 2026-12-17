import express from "express";
import mongoose from "mongoose";

import Admission from "../models/Admission.js";
import Bed from "../models/Bed.js";
import Room from "../models/Room.js";
import PG from "../models/PG.js";
import User from "../models/User.js";

import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Verify that PG belongs to logged-in Owner
const verifyOwnerPG = async (pgId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(pgId)) {
    return null;
  }

  return PG.findOne({
    _id: pgId,
    owner: ownerId,
  });
};

// GET OWNER ADMISSIONS
// GET /api/admissions?pgId=...
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId } = req.query;

    if (!pgId) {
      return res.status(400).json({
        success: false,
        message: "PG ID is required.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or access denied.",
      });
    }

    const admissions = await Admission.find({
      pg: pg._id,
      owner: req.user._id,
    })
      .populate("student", "name email phone")
      .populate("room", "roomNumber roomType floor")
      .populate("bed", "bedNumber status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      admissions,
    });
  } catch (error) {
    console.error("GET ADMISSIONS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admissions.",
    });
  }
});

// GET AVAILABLE ROOMS
// GET /api/admissions/available-rooms?pgId=...
router.get("/available-rooms", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId } = req.query;

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or access denied.",
      });
    }

    const rooms = await Room.find({
      pg: pg._id,
      owner: req.user._id,
      isActive: true,
    }).sort({ roomNumber: 1 });

    const availableRooms = [];

    for (const room of rooms) {
      const availableBeds = await Bed.find({
        pg: pg._id,
        owner: req.user._id,
        room: room._id,
        status: "Available",
        student: null,
      }).select("bedNumber");

      if (availableBeds.length > 0) {
        availableRooms.push({
          _id: room._id,
          roomNumber: room.roomNumber,
          roomType: room.roomType,
          floor: room.floor,
          rentPerBed: room.rentPerBed,
          availableBeds,
        });
      }
    }

    return res.status(200).json({
      success: true,
      rooms: availableRooms,
    });
  } catch (error) {
    console.error("AVAILABLE ROOMS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch available rooms.",
    });
  }
});

// ASSIGN ROOM AND BED
// POST /api/admissions/:id/assign
router.post("/:id/assign", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId, roomId, bedId } = req.body;

    if (!pgId || !roomId || !bedId) {
      return res.status(400).json({
        success: false,
        message: "PG, room and bed are required.",
      });
    }

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or access denied.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(req.params.id) ||
      !mongoose.Types.ObjectId.isValid(roomId) ||
      !mongoose.Types.ObjectId.isValid(bedId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission, room or bed ID.",
      });
    }

    const admission = await Admission.findOne({
      _id: req.params.id,
      pg: pg._id,
      owner: req.user._id,
      status: "Enquiry",
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found or already admitted.",
      });
    }

    const room = await Room.findOne({
      _id: roomId,
      pg: pg._id,
      owner: req.user._id,
      isActive: true,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found in selected PG.",
      });
    }

    const bed = await Bed.findOneAndUpdate(
      {
        _id: bedId,
        room: room._id,
        pg: pg._id,
        owner: req.user._id,
        status: "Available",
        student: null,
      },
      {
        $set: {
          status: "Occupied",
          student: admission.student,
        },
      },
      { new: true }
    );

    if (!bed) {
      return res.status(409).json({
        success: false,
        message: "This bed is no longer available.",
      });
    }

    try {
      const updatedAdmission = await Admission.findOneAndUpdate(
        {
          _id: admission._id,
          status: "Enquiry",
        },
        {
          $set: {
            room: room._id,
            bed: bed._id,
            monthlyRent: room.rentPerBed,
            admissionDate: new Date(),
            status: "Admitted",
          },
        },
        { new: true }
      );

      if (!updatedAdmission) {
        await Bed.updateOne(
          { _id: bed._id, student: admission.student },
          { $set: { status: "Available", student: null } }
        );

        return res.status(409).json({
          success: false,
          message: "Admission was already updated.",
        });
      }

      await User.updateOne(
        {
          _id: admission.student,
          role: "User",
        },
        {
          $set: {
            pg: pg._id,
            assignedRoom: room._id,
            admissionDate: updatedAdmission.admissionDate,
          },
        }
      );

      await Room.updateOne(
        { _id: room._id, pg: pg._id, owner: req.user._id },
        { $inc: { occupiedBeds: 1 } }
      );

      const result = await Admission.findById(updatedAdmission._id)
        .populate("student", "name email phone")
        .populate("room", "roomNumber roomType floor")
        .populate("bed", "bedNumber status");

      return res.status(200).json({
        success: true,
        message: "Student admitted and bed assigned successfully.",
        admission: result,
      });
    } catch (updateError) {
      await Bed.updateOne(
        { _id: bed._id, student: admission.student },
        { $set: { status: "Available", student: null } }
      );

      throw updateError;
    }
  } catch (error) {
    console.error("ASSIGN ADMISSION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to assign room and bed.",
    });
  }
});

// CHECK OUT STUDENT
// PUT /api/admissions/:id/checkout
router.put("/:id/checkout", protect, ownerOnly, async (req, res) => {
  try {
    const { pgId } = req.body;

    const pg = await verifyOwnerPG(pgId, req.user._id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or access denied.",
      });
    }

    const admission = await Admission.findOne({
      _id: req.params.id,
      pg: pg._id,
      owner: req.user._id,
      status: "Admitted",
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Active admission not found.",
      });
    }

    if (admission.bed) {
      await Bed.updateOne(
        {
          _id: admission.bed,
          pg: pg._id,
          owner: req.user._id,
          student: admission.student,
        },
        {
          $set: {
            status: "Available",
            student: null,
          },
        }
      );
    }

    await Room.updateOne(
      {
        _id: admission.room,
        pg: pg._id,
        owner: req.user._id,
        occupiedBeds: { $gt: 0 },
      },
      { $inc: { occupiedBeds: -1 } }
    );

    admission.status = "Checked Out";
    admission.checkOutDate = new Date();

    await admission.save();

    await User.updateOne(
      {
        _id: admission.student,
        pg: pg._id,
      },
      {
        $set: {
          pg: null,
          assignedRoom: null,
          admissionDate: null,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Student checked out successfully.",
    });
  } catch (error) {
    console.error("CHECKOUT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete checkout.",
    });
  }
});

export default router;