import jwt from "jsonwebtoken";
import User from "../models/User.js";

// AUTHENTICATION
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Token missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT configuration missing.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id).select(
      "-password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Account is inactive.",
      });
    }

    // Only Owner and Student accounts are allowed
    if (!["Owner", "User"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // Verify token role against current database role
    if (decoded.role !== user.role) {
      return res.status(401).json({
        success: false,
        message: "User role changed. Please login again.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("AUTH ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
    });
  }
};

// OWNER ACCESS
export const ownerOnly = (req, res, next) => {
  if (req.user?.role !== "Owner") {
    return res.status(403).json({
      success: false,
      message: "Owner access only.",
    });
  }

  next();
};

// STUDENT ACCESS
export const userOnly = (req, res, next) => {
  if (req.user?.role !== "User") {
    return res.status(403).json({
      success: false,
      message: "Student access only.",
    });
  }

  next();
};

export default {
  protect,
  ownerOnly,
  userOnly,
};