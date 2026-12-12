import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drive",
      required: true,
      index: true,
    },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    room: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["open", "booked"],
      default: "open",
      index: true,
    },
  },
  { timestamps: true },
);

export const Slot = mongoose.model("Slot", slotSchema);
