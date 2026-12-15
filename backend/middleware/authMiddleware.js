import jwt from "jsonwebtoken";
import User from "../models/User.js";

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

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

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

    req.user = user;
    next();
  } catch (error) {
    console.error("AUTH ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid token. Please login again.",
    });
  }
};

// OWNER ACCESS
export const ownerOnly = (req, res, next) => {
  if (req.user?.role === "Owner") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Owner access only.",
  });
};

// SUPER ADMIN ACCESS
export const superAdminOnly = (req, res, next) => {
  if (req.user?.role === "SuperAdmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Super Admin access only.",
  });
};

export default { protect, ownerOnly, superAdminOnly }