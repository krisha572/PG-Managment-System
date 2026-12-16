import express from "express";

import ContactMessage from "../models/ContactMessage.js";

import {
  protect,
  ownerOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// PUBLIC: SUBMIT CONTACT MESSAGE
// POST /api/contact
// ==========================================

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields.",
      });
    }

    const newMessage = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Your message has been submitted successfully.",
      contactMessage: newMessage,
    });
  } catch (error) {
    console.error("SUBMIT CONTACT MESSAGE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit your message.",
    });
  }
});

// ==========================================
// OWNER: GET ALL CONTACT MESSAGES
// GET /api/contact
// All Owners see the same messages
// ==========================================

router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("GET CONTACT MESSAGES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact messages.",
    });
  }
});

// ==========================================
// OWNER: MARK MESSAGE AS READ / UNREAD
// PATCH /api/contact/:id/read
// ==========================================

router.patch("/:id/read", protect, ownerOnly, async (req, res) => {
  try {
    const { isRead } = req.body;

    if (typeof isRead !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid read status is required.",
      });
    }

    const contactMessage = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { isRead } },
      { new: true, runValidators: true }
    );

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message status updated successfully.",
      contactMessage,
    });
  } catch (error) {
    console.error("UPDATE CONTACT MESSAGE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update message status.",
    });
  }
});

// ==========================================
// OWNER: DELETE CONTACT MESSAGE
// DELETE /api/contact/:id
// ==========================================

router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const contactMessage = await ContactMessage.findByIdAndDelete(
      req.params.id
    );

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE CONTACT MESSAGE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete contact message.",
    });
  }
});

export default router;