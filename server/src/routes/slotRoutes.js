import { Router } from "express";
import { listSlots } from "../controllers/slotController.js";
import { validate } from "../middleware/validate.js";
import { listByDriveSchema } from "../validators/bookingValidators.js";

const router = Router();

router.get("/", validate(listByDriveSchema), listSlots);

export default router;
