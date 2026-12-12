import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drive",
      required: true,
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Slot",
      required: true,
      unique: true,
    },
    studentName: { type: String, required: true, trim: true },
    studentEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    bookedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

bookingSchema.index({ drive: 1, studentEmail: 1 }, { unique: true });

export const Booking = mongoose.model("Booking", bookingSchema);
