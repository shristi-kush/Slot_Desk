import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  listBookings,
} from "../controllers/bookingController.js";
import { validate } from "../middleware/validate.js";
import {
  bookingIdSchema,
  createBookingSchema,
  listByDriveSchema,
} from "../validators/bookingValidators.js";

const router = Router();

router.get("/", validate(listByDriveSchema), listBookings);
router.post("/", validate(createBookingSchema), createBooking);
router.delete("/:id", validate(bookingIdSchema), cancelBooking);

export default router;
