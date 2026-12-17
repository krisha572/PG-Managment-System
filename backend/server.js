import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import complaintsRoutes from "./routes/ComplaintsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import contactRoutes from "./routes/ContactRoutes.js";
import pgRoutes from "./routes/pgRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// FRONTEND URLS
const allowedOrigins = [
  "https://pg-managment-system.vercel.app",
  "http://localhost:5173",
];

// CORS CONFIGURATION
app.use(
  cors({
    origin: (origin, callback) => {
      const isVercelPreview =
        origin &&
        /^https:\/\/pg-managment-system-[a-z0-9-]+-krishafuletariya-4170s-projects\.vercel\.app$/i.test(
          origin
        );

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isVercelPreview
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// GLOBAL MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// HOME ROUTE
app.get("/", (req, res) => {
  res.status(200).send("StayEase PG Backend Running");
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pgs", pgRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/complaints", complaintsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);

// COMPLAINT API TEST
app.get("/api/complaints/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Complaints API is working",
  });
});

// NOT FOUND ROUTE
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
  console.error("SERVER ERROR:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

// MONGODB CONNECTION
const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in environment variables");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`StayEase PG server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server Startup Error:", error.message);
    process.exit(1);
  }
};

startServer();