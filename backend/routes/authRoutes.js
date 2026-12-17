import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const isProduction = process.env.NODE_ENV === "production";

// TOKEN GENERATION
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" }
  );
};

// COOKIE OPTIONS
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// USER RESPONSE DATA
const userData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

// CHECK REQUIRED ENV VARIABLES
const checkSecrets = (res) => {
  if (
    !process.env.JWT_SECRET ||
    !process.env.REFRESH_TOKEN_SECRET
  ) {
    res.status(500).json({
      success: false,
      message: "Authentication server configuration error.",
    });
    return false;
  }

  return true;
};

// GENERATE LOGIN RESPONSE
const sendLoginResponse = (res, user, message) => {
  const token = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.cookie("refreshToken", refreshToken, cookieOptions);

  return res.status(200).json({
    success: true,
    message,
    token,
    user: userData(user),
  });
};

// STUDENT REGISTRATION
// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    if (!checkSecrets(res)) return;

    const { name, email, password, phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Student creates their own account.
    // PG and room will be assigned after Owner approval.
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || "",
      role: "User",
    });

    const token = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Student registration successful.",
      token,
      user: userData(newUser),
    });
  } catch (error) {
    console.error("STUDENT REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Student registration failed.",
    });
  }
});

// OWNER REGISTRATION
// POST /api/auth/owner-register
router.post("/owner-register", async (req, res) => {
  try {
    if (!checkSecrets(res)) return;

    const { name, email, password, phone } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newOwner = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      role: "Owner",
    });

    const token = generateAccessToken(newOwner);
    const refreshToken = generateRefreshToken(newOwner);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Owner registration successful.",
      token,
      user: userData(newOwner),
    });
  } catch (error) {
    console.error("OWNER REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Owner registration failed.",
    });
  }
});

// COMMON LOGIN - STUDENT AND OWNER
// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    if (!checkSecrets(res)) return;

    const { email, password, role } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user || !["Owner", "User"].includes(user.role)) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // If frontend sends a role, verify it.
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to use this login.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return sendLoginResponse(
      res,
      user,
      "Login successful."
    );
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
});

// OWNER LOGIN
// POST /api/auth/owner-login
router.post("/owner-login", async (req, res) => {
  req.body.role = "Owner";
  return router.handle(req, res);
});

// STUDENT LOGIN
// POST /api/auth/student-login
router.post("/student-login", async (req, res) => {
  req.body.role = "User";
  return router.handle(req, res);
});

// REFRESH ACCESS TOKEN
// POST /api/auth/refresh
router.post("/refresh", async (req, res) => {
  try {
    if (!checkSecrets(res)) return;

    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found.",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decoded.id);

    if (
      !user ||
      !user.isActive ||
      !["Owner", "User"].includes(user.role)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive account.",
      });
    }

    const token = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Rotate refresh token
    res.cookie(
      "refreshToken",
      newRefreshToken,
      cookieOptions
    );

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      token,
    });
  } catch (error) {
    console.error("REFRESH TOKEN ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token.",
    });
  }
});

// LOGOUT
// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/api/auth",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
});

export default router;