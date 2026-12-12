import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },

    roomType: {
      type: String,
      enum: ["Single", "Double", "Triple", "Sharing"],
      required: true,
    },

    floor: {
      type: String,
      required: true,
    },

    totalBeds: {
      type: Number,
      required: true,
      min: 1,
    },

    occupiedBeds: {
      type: Number,
      default: 0,
      min: 0,
    },

    rentPerBed: {
      type: Number,
      required: true,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

roomSchema.index({ roomNumber: 1 }, { unique: true });

const Room = mongoose.model("Room", roomSchema);

export default Room;