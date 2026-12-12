import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import User from "./models/User.js";

// Load .env file
dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const resetOwnerPassword = async () => {
  try {
    // Your .env variable is MONGO_URI
    const mongoUrl = process.env.MONGO_URI;

    if (!mongoUrl) {
      throw new Error("MONGO_URI .env file mein nahi mila!");
    }

    // Connect MongoDB
    await mongoose.connect(mongoUrl);
    console.log("MongoDB connected successfully!");

    // Owner details
    const ownerEmail = "owner@gmail.com";
    const newPassword = "Owner@12345";

    // Hash password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update existing Owner password
    const owner = await User.findOneAndUpdate(
      {
        email: ownerEmail,
        role: "Owner",
      },
      {
        $set: { password: hashedPassword },
      },
      { new: true }
    );

    if (!owner) {
      console.log("Owner account not found!");
    } else {
      console.log("Owner password reset successfully!");
      console.log("Email:", owner.email);
    }

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB disconnected.");
    }
  }
};

resetOwnerPassword();