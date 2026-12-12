import { Drive } from "../models/Drive.js";
import { Slot } from "../models/Slot.js";
import { notFound } from "../middleware/errorHandler.js";

export async function getActiveDrive(_req, res, next) {
  try {
    const drive = await Drive.findOne({ isActive: true }).lean();
    if (!drive) {
      throw notFound("No active drive found");
    }

    const [openCount, bookedCount] = await Promise.all([
      Slot.countDocuments({ drive: drive._id, status: "open" }),
      Slot.countDocuments({ drive: drive._id, status: "booked" }),
    ]);

    res.json({
      ...drive,
      openSlots: openCount,
      bookedSlots: bookedCount,
    });
  } catch (err) {
    next(err);
  }
}
