import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import ComplaintsRoutes from "./routes/ComplaintsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";
import contactRoutes from "./routes/ContactRoutes.js";
import pgRoutes from "./routes/pgRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed frontend URLs
const allowedOrigins = [
  "https://pg-managment-system.vercel.app",
];

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin === "http://localhost:5173" ||
        /^https:\/\/pg-managment-system-[a-z0-9-]+-krishafuletariya-4170s-projects\.vercel\.app$/i.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// Middleware
app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pgs", pgRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/complaints", ComplaintsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/super-admin", superAdminRoutes);
app.use("/api/contact", contactRoutes);

// Backend home route
app.get("/", (req, res) => {
  res.status(200).send("PG Hostel Management Backend Running");
});

// Complaint test route
app.get("/api/complaints/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Complaints API is working",
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });