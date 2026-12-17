import express from "express";
import PG from "../models/PG.js";
import {
  protect,
  ownerOnly,
  superAdminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE PG - OWNER ONLY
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
      !pgName?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim() ||
      !contactNumber?.trim() ||
      !genderPreference
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required PG details.",
      });
    }

    const pg = await PG.create({
      owner: req.user._id,
      pgName,
      description,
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
      success: true,
      message: "PG created and published successfully!",
      pg,
    });
  } catch (error) {
    console.error("CREATE PG ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// OWNER - GET MY PGs
router.get("/my-pgs", protect, ownerOnly, async (req, res) => {
  try {
    const pgs = await PG.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      pgs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUBLIC WEBSITE - GET ALL PUBLISHED PGs
router.get("/public", async (req, res) => {
  try {
    const pgs = await PG.find({
      isPublished: true,
    })
      .populate("owner", "name phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      pgs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SUPER ADMIN - VIEW ALL PGs ONLY
router.get(
  "/admin/all",
  protect,
  superAdminOnly,
  async (req, res) => {
    try {
      const pgs = await PG.find()
        .populate("owner", "name email phone")
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        pgs,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// PUBLIC WEBSITE - GET SINGLE PUBLISHED PG
router.get("/public/:id", async (req, res) => {
  try {
    const pg = await PG.findOne({
      _id: req.params.id,
      isPublished: true,
    }).populate("owner", "name phone");

    if (!pg) {
      return res.status(404).json({
        message: "PG not found.",
      });
    }

    res.json({
      success: true,
      pg,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE OWN PG
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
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

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const pg = await PG.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!pg) {
      return res.status(404).json({
        message: "PG not found or you do not own this PG.",
      });
    }

    res.json({
      success: true,
      message: "PG updated successfully!",
      pg,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE OWN PG
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const pg = await PG.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        message: "PG not found or you do not own this PG.",
      });
    }

    res.json({
      success: true,
      message: "PG deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
