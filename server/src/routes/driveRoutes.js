import { Router } from "express";
import { getActiveDrive } from "../controllers/driveController.js";

const router = Router();

router.get("/active", getActiveDrive);

export default router;
