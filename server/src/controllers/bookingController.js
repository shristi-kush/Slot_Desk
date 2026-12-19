import { Booking } from "../models/Booking.js";
import { Drive } from "../models/Drive.js";
import { Slot } from "../models/Slot.js";
import { conflict, forbidden, notFound } from "../middleware/errorHandler.js";

export async function listBookings(req, res, next) {
  try {
    const { driveId } = req.query;
    const drive = await Drive.findById(driveId).lean();
    if (!drive) {
      throw notFound("Drive not found");
    }

    const bookings = await Booking.find({ drive: driveId })
      .populate("slot", "startsAt endsAt room status")
      .sort({ bookedAt: -1 })
      .lean();

    res.json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function createBooking(req, res, next) {
  const { driveId, slotId } = req.body;
  const studentName = req.user.name;
  const studentEmail = req.user.email;
  let reservedSlotId = null;

  try {
    const drive = await Drive.findById(driveId).lean();
    if (!drive) {
      throw notFound("Drive not found");
    }
    if (!drive.isActive) {
      throw conflict("This drive is not accepting bookings");
    }

    const slot = await Slot.findOneAndUpdate(
      { _id: slotId, drive: driveId, status: "open" },
      { status: "booked" },
      { new: true },
    );

    if (!slot) {
      const existing = await Slot.findById(slotId).lean();
      if (!existing || String(existing.drive) !== String(driveId)) {
        throw notFound("Slot not found for this drive");
      }
      throw conflict("That slot is already taken");
    }

    reservedSlotId = slot._id;

    let booking;
    try {
      booking = await Booking.create({
        drive: driveId,
        slot: slotId,
        studentName,
        studentEmail,
      });
      reservedSlotId = null;
    } catch (createErr) {
      await Slot.findByIdAndUpdate(slot._id, { status: "open" });
      reservedSlotId = null;
      throw createErr;
    }

    const populated = await Booking.findById(booking._id)
      .populate("slot", "startsAt endsAt room status")
      .lean();

    res.status(201).json(populated);
  } catch (err) {
    if (reservedSlotId) {
      await Slot.findByIdAndUpdate(reservedSlotId, { status: "open" });
    }
    next(err);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      throw notFound("Booking not found");
    }
    if (booking.studentEmail !== req.user.email) {
      throw forbidden("You can only cancel your own booking");
    }

    const slotId = booking.slot;
    await booking.deleteOne();
    await Slot.findByIdAndUpdate(slotId, { status: "open" });

    res.json({ message: "Booking cancelled", slotId });
  } catch (err) {
    next(err);
  }
}
