import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const createOwner = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "owner@gmail.com";
    const password = "owner123";

    const existingOwner = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingOwner) {
      if (existingOwner.role === "Owner") {
        console.log("Owner account already exists.");
      } else {
        console.log("This email already belongs to a User.");
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name: "StayEase Owner",
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "Owner",
      pgName: "StayEase PG",
      isActive: true,
    });

    console.log("Owner account created successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createOwner();