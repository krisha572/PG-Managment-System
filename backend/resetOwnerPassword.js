import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const changeOwnerDetails = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    // Current database wala Owner email
    const oldEmail = "your_owner_email";

    // Jo naya email rakhna hai
    const newEmail = "owner@gmail.com";

    // Jo naya password rakhna hai
    const newPassword = "owner123";

    const owner = await User.findOne({
      email: oldEmail.trim().toLowerCase(),
      role: "Owner",
    });

    if (!owner) {
      console.log("Owner account not found");
      return;
    }

    // Check if new email is already used
    const existingUser = await User.findOne({
      email: newEmail.trim().toLowerCase(),
      _id: { $ne: owner._id },
    });

    if (existingUser) {
      console.log("This email is already registered");
      return;
    }

    owner.email = newEmail.trim().toLowerCase();
    owner.password = await bcrypt.hash(newPassword, 10);

    await owner.save();

    console.log("Owner email and password updated successfully!");
  } catch (error) {
    console.log(error.message);
  } finally {
    await mongoose.disconnect();
  }
};

changeOwnerDetails();