import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  listBookings,
} from "../controllers/bookingController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import {
  bookingIdSchema,
  createBookingSchema,
  listByDriveSchema,
} from "../validators/bookingValidators.js";

const router = Router();

router.get("/", validate(listByDriveSchema), listBookings);
router.post("/", requireAuth, validate(createBookingSchema), createBooking);
router.delete("/:id", requireAuth, validate(bookingIdSchema), cancelBooking);

export default router;
