import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // BASIC DETAILS
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    // ACCOUNT ROLE
    role: {
      type: String,
      enum: ["SuperAdmin", "Owner", "User"],
      default: "User",
      required: true,
    },

    // OWNER PROFILE DETAILS
    pgName: {
      type: String,
      default: "StayEase PG",
      trim: true,
    },

    // STUDENT PG ASSOCIATION
    // Set when Owner approves the student's admission.
    pg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PG",
      default: null,
      index: true,
    },

    // STUDENT ROOM ASSIGNMENT
    assignedRoom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },

    // STUDENT ADMISSION DATE
    admissionDate: {
      type: Date,
      default: null,
    },

    // ACCOUNT STATUS
    isActive: {
      type: Boolean,
      default: true,
    },

    // FORGOT PASSWORD OTP FIELDS
    resetOtpHash: {
      type: String,
      default: null,
    },

    resetOtpExpires: {
      type: Date,
      default: null,
    },

    resetOtpAttempts: {
      type: Number,
      default: 0,
    },

    resetOtpBlockedUntil: {
      type: Date,
      default: null,
    },

    resetOtpVerifiedUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// INDEXES
userSchema.index({ pg: 1, role: 1 });
userSchema.index({ assignedRoom: 1 });

// MODEL
const User = mongoose.model("User", userSchema);

export default User;