import { Router } from "express";
import { createPeriod, getCurrentPeriod, getPeriod } from "./period.controller.js";

const router = Router();

router.post("/create", createPeriod);
router.get("/getperiod", getPeriod);
router.get("/current", getCurrentPeriod);

export default router;