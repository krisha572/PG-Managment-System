import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const createSuperAdmin = async () => {
  try {
    console.log("Starting Super Admin creation...");

    const {
      MONGO_URI,
      SUPER_ADMIN_NAME,
      SUPER_ADMIN_EMAIL,
      SUPER_ADMIN_PASSWORD,
    } = process.env;

    // Check environment variables
    if (
      !MONGO_URI ||
      !SUPER_ADMIN_NAME ||
      !SUPER_ADMIN_EMAIL ||
      !SUPER_ADMIN_PASSWORD
    ) {
      throw new Error(
        "Missing environment variables. Check backend/.env file."
      );
    }

    if (SUPER_ADMIN_PASSWORD.length < 12) {
      throw new Error(
        "Password must contain at least 12 characters."
      );
    }

    // Connect to MongoDB
    console.log("Connecting to MongoDB...");

    await mongoose.connect(MONGO_URI);

    console.log("MongoDB connected successfully.");

    const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

    // Check existing account
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        "This email already exists. No account was changed."
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      SUPER_ADMIN_PASSWORD,
      12
    );

    // Create Super Admin
    const superAdmin = await User.create({
      name: SUPER_ADMIN_NAME.trim(),
      email,
      password: hashedPassword,
      role: "SuperAdmin",
      isActive: true,
    });

    console.log("--------------------------------");
    console.log("Super Admin created successfully!");
    console.log("Name:", superAdmin.name);
    console.log("Email:", superAdmin.email);
    console.log("Role:", superAdmin.role);
    console.log("--------------------------------");

  } catch (error) {
    console.error("SUPER ADMIN CREATION ERROR:");
    console.error(error.message);

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB disconnected.");
    }
  }
};

createSuperAdmin();