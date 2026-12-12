import { Drive } from "../models/Drive.js";
import { Slot } from "../models/Slot.js";
import { notFound } from "../middleware/errorHandler.js";

export async function listSlots(req, res, next) {
  try {
    const { driveId, status } = req.query;
    const drive = await Drive.findById(driveId).lean();
    if (!drive) {
      throw notFound("Drive not found");
    }

    const filter = { drive: driveId };
    if (status) {
      filter.status = status;
    }

    const slots = await Slot.find(filter).sort({ startsAt: 1 }).lean();
    res.json(slots);
  } catch (err) {
    next(err);
  }
}
