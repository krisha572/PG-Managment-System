import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    pg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PG",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    enquiryMessage: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Enquiry", "Admitted", "Checked Out"],
      default: "Enquiry",
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },
    bed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
      default: null,
    },
    admissionDate: {
      type: Date,
      default: null,
    },
    checkOutDate: {
      type: Date,
      default: null,
    },
    monthlyRent: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

admissionSchema.index({ pg: 1, status: 1 });
admissionSchema.index({ student: 1, status: 1 });

const Admission = mongoose.model("Admission", admissionSchema);

export default Admission;