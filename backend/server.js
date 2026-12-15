import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import complaintRoutes from "./routes/ComplaintsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import superAdminRoutes from "./routes/superAdminRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "https://pg-managment-system.vercel.app",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/superadmin", superAdminRoutes);
// Backend Home
app.get("/", (req, res) => {
  res.send("PG Hostel Management Backend Running");
});

// Complaint Test
app.get("/api/complaints/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Complaint route working",
  });
});

// MongoDB Connection
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Error:", error.message);
  });