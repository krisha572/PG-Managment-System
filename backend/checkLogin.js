import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

async function checkLogin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "YAHAN_APNA_REGISTERED_EMAIL_LIKHO";

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    console.log("Database:", mongoose.connection.name);

    if (!user) {
      console.log("User found: NO");
      return;
    }

    console.log("User found: YES");
    console.log("Role:", user.role);
    console.log("Active:", user.isActive);

    const match = await bcrypt.compare(
      "User123456",
      user.password
    );

    console.log("Password matches:", match);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkLogin();