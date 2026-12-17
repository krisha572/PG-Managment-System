import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

/* ==============================
   TOKEN GENERATION
============================== */

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    process.env.REFRESH_TOKEN_SECRET
  );
};

/* ==============================
   COOKIE OPTIONS
============================== */

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/api/auth",
  maxAge: 10 * 365 * 24 * 60 * 60 * 1000,
};

/* ==============================
   USER DATA
============================== */

const userData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/* ==============================
   STUDENT REGISTRATION
   POST /api/auth/register
============================== */

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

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
      message: "Student registration successful.",
      token,
      user: userData(newUser),
    });
  } catch (error) {
    console.error("STUDENT REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Student registration failed.",
    });
  }
});

/* ==============================
   OWNER REGISTRATION
   POST /api/auth/owner-register
============================== */

router.post("/owner-register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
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
      message: "Owner registration successful.",
      token,
      user: userData(newOwner),
    });
  } catch (error) {
    console.error("OWNER REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Owner registration failed.",
    });
  }
});

/* ==============================
   STUDENT / OWNER LOGIN
   POST /api/auth/login
============================== */

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user || user.role === "SuperAdmin") {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive. Contact administrator.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: userData(user),
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed.",
    });
  }
});

/* ==============================
   SUPER ADMIN LOGIN
   POST /api/auth/super-admin-login
============================== */

router.post("/super-admin-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
      role: "SuperAdmin",
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Super Admin account is inactive.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(200).json({
      message: "Super Admin login successful.",
      token,
      user: userData(user),
    });
  } catch (error) {
    console.error("SUPER ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Super Admin login failed.",
    });
  }
});

/* ==============================
   REFRESH TOKEN
   POST /api/auth/refresh
============================== */

router.post("/refresh", async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token not found.",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Invalid or inactive account.",
      });
    }

    const token = generateAccessToken(user);

    return res.status(200).json({
      message: "Token refreshed successfully.",
      token,
    });
  } catch (error) {
    console.error("REFRESH TOKEN ERROR:", error.message);

    return res.status(401).json({
      message: "Invalid or expired refresh token.",
    });
  }
});

/* ==============================
   LOGOUT
   POST /api/auth/logout
============================== */

router.post("/logout", (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/api/auth",
  });

  return res.status(200).json({
    message: "Logout successful.",
  });
});

/* ==============================
   DEFAULT EXPORT
============================== */

export default router;