import mongoose from "mongoose";

const driveSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    driveDate: { type: Date, required: true },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true },
);

driveSchema.index({ isActive: 1 });

export const Drive = mongoose.model("Drive", driveSchema);
