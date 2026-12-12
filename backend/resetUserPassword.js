import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline";
import User from "./models/User.js";

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function resetPassword() {
  try {
    const email = await new Promise((resolve) => {
      rl.question("Enter registered User email: ", resolve);
    });

    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "User",
    });

    if (!user) {
      console.log("User not found!");
      return;
    }

    user.password = await bcrypt.hash("User123456", 10);
    await user.save();

    console.log("Password reset successful!");
    console.log("New password: User123456");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    rl.close();
  }
}

resetPassword();