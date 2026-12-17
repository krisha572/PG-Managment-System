import express from "express";
import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import User from "../models/User.js";
import PG from "../models/PG.js";

import {
  protect,
  ownerOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Check whether student belongs to logged-in Owner
const findOwnerStudent = async (userId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return null;
  }

  const ownerPGs = await PG.find({
    owner: ownerId,
  }).select("_id");

  const pgIds = ownerPGs.map((pg) => pg._id);

  if (!pgIds.length) {
    return null;
  }

  return User.findOne({
    _id: userId,
    role: "User",
    pg: { $in: pgIds },
  });
};

// USER: GET MY PAYMENTS
router.get("/my", protect, async (req, res) => {
  try {
    const payments = await Payment.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// OWNER: GET PAYMENTS OF ALL OWN PG STUDENTS
router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const ownerPGs = await PG.find({
      owner: req.user._id,
    }).select("_id");

    const pgIds = ownerPGs.map((pg) => pg._id);

    if (!pgIds.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        payments: [],
      });
    }

    const students = await User.find({
      role: "User",
      pg: { $in: pgIds },
    }).select("_id");

    const studentIds = students.map((student) => student._id);

    const payments = await Payment.find({
      user: { $in: studentIds },
    })
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// OWNER: CREATE PAYMENT
router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const {
      user,
      amount,
      paymentMethod,
      status,
      description,
      paymentDate,
    } = req.body;

    if (!user || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Student and payment amount are required.",
      });
    }

    const student = await findOwnerStudent(
      user,
      req.user._id
    );

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "Student not found or access denied.",
      });
    }

    const payment = await Payment.create({
      user: student._id,
      amount,
      paymentMethod,
      status,
      description,
      ...(paymentDate && { paymentDate }),
    });

    await payment.populate("user", "name email phone");

    res.status(201).json({
      success: true,
      message: "Payment created successfully.",
      payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// OWNER: UPDATE PAYMENT
router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const student = await findOwnerStudent(
      payment.user,
      req.user._id
    );

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this payment.",
      });
    }

    // Change student only if a new student ID is provided
    if (req.body.user !== undefined) {
      const newStudent = await findOwnerStudent(
        req.body.user,
        req.user._id
      );

      if (!newStudent) {
        return res.status(403).json({
          success: false,
          message: "Student not found or access denied.",
        });
      }

      payment.user = newStudent._id;
    }

    // Update only provided fields
    const allowedFields = [
      "amount",
      "paymentMethod",
      "status",
      "description",
      "paymentDate",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        payment[field] = req.body[field];
      }
    });

    await payment.save();
    await payment.populate("user", "name email phone");

    res.status(200).json({
      success: true,
      message: "Payment updated successfully.",
      payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// OWNER: DELETE PAYMENT
router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const student = await findOwnerStudent(
      payment.user,
      req.user._id
    );

    if (!student) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this payment.",
      });
    }

    await payment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;