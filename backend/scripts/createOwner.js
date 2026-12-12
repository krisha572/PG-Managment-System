import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

async function createOwner() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingOwner = await User.findOne({ role: "Owner" });

    if (existingOwner) {
      console.log("Owner account already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      process.env.OWNER_PASSWORD,
      12
    );

    await User.create({
      name: process.env.OWNER_NAME,
      email: process.env.OWNER_EMAIL,
      password: hashedPassword,
      role: "Owner",
    });

    console.log("Owner account created successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createOwner();