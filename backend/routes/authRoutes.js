import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.REFRESH_TOKEN_SECRET
  );
};

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/api/auth",
  maxAge: 10 * 365 * 24 * 60 * 60 * 1000,
};

const userData = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// USER REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
      role: "User",
    });

    const token = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: userData(newUser),
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({
      message: "Registration failed.",
    });
  }
});

// USER / OWNER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password.",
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

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account is inactive.",
      });
    }

    const passwordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordCorrect) {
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

// SUPER ADMIN LOGIN
router.post("/super-admin-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await User.findOne({
      email: normalizedEmail,
      role: "SuperAdmin",
    });

    if (!admin) {
      return res.status(401).json({
        message: "Invalid Super Admin credentials.",
      });
    }

    if (admin.isActive === false) {
      return res.status(403).json({
        message: "Super Admin account is inactive.",
      });
    }

    const passwordCorrect = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordCorrect) {
      return res.status(401).json({
        message: "Invalid Super Admin credentials.",
      });
    }

    const token = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(200).json({
      message: "Super Admin login successful.",
      token,
      user: userData(admin),
    });
  } catch (error) {
    console.error("SUPER ADMIN LOGIN ERROR:", error);
    return res.status(500).json({
      message: "Super Admin login failed.",
    });
  }
});

// REFRESH TOKEN
router.post("/refresh", async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Please login again.",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user || user.isActive === false) {
      return res.status(401).json({
        message: "Account unavailable.",
      });
    }

    const token = generateAccessToken(user);

    return res.status(200).json({ token });
  } catch (error) {
    return res.status(401).json({
      message: "Invalid refresh token.",
    });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/api/auth",
  });

  return res.status(200).json({
    message: "Logout successful.",
  });
});

export default router;