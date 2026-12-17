import express from "express";
import mongoose from "mongoose";
import PG from "../models/PG.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC: GET ALL PUBLISHED PGs
router.get("/public", async (req, res) => {
  try {
    const pgs = await PG.find({ isPublished: true }).sort({
      createdAt: -1,
    });

    res.status(200).json(pgs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch PG listings",
      error: error.message,
    });
  }
});

// OWNER: GET ALL OWN PGs
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const pgs = await PG.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json(pgs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch PGs",
      error: error.message,
    });
  }
});

// OWNER: CREATE PG
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const {
      pgName,
      description,
      address,
      city,
      state,
      pincode,
      contactNumber,
      genderPreference,
      facilities,
      photos,
    } = req.body;

    if (
      !pgName ||
      !address ||
      !city ||
      !state ||
      !pincode ||
      !contactNumber ||
      !genderPreference
    ) {
      return res.status(400).json({
        message: "Please fill all required PG details",
      });
    }

    const pg = await PG.create({
      owner: req.user._id,
      pgName,
      description: description || "",
      address,
      city,
      state,
      pincode,
      contactNumber,
      genderPreference,
      facilities: Array.isArray(facilities) ? facilities : [],
      photos: Array.isArray(photos) ? photos : [],
      isPublished: true,
    });

    res.status(201).json({
      message: "PG created and published successfully",
      pg,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create PG",
      error: error.message,
    });
  }
});

// OWNER: UPDATE PG
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid PG ID" });
    }

    const allowedFields = [
      "pgName",
      "description",
      "address",
      "city",
      "state",
      "pincode",
      "contactNumber",
      "genderPreference",
      "facilities",
      "photos",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const pg = await PG.findOneAndUpdate(
      { _id: id, owner: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!pg) {
      return res.status(404).json({
        message: "PG not found or you are not authorized",
      });
    }

    res.status(200).json({
      message: "PG updated successfully",
      pg,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update PG",
      error: error.message,
    });
  }
});

// OWNER: DELETE PG
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid PG ID" });
    }

    const pg = await PG.findOneAndDelete({
      _id: id,
      owner: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        message: "PG not found or you are not authorized",
      });
    }

    res.status(200).json({
      message: "PG deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete PG",
      error: error.message,
    });
  }
});

export default router;