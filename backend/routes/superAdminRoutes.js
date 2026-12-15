import express from "express";
import {
  protect,
  superAdminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Verify Super Admin account
router.get("/me", protect, superAdminOnly, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Super Admin verified successfully.",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

export default router;