import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

const createOwner = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const email = "owner@gmail.com";
    const password = "Owner123456";

    const hashedPassword = await bcrypt.hash(password, 10);

    let owner = await User.findOne({ email });

    if (owner) {
      owner.name = "Owner";
      owner.password = hashedPassword;
      owner.role = "Owner";
      owner.isActive = true;
      await owner.save();
    } else {
      owner = await User.create({
        name: "Owner",
        email,
        password: hashedPassword,
        phone: "9999999999",
        role: "Owner",
        isActive: true
      });
    }

    console.log("Owner account created/updated successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

createOwner();