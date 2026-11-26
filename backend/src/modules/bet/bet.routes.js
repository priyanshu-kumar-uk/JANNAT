import { Router } from "express";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { validatePlaceBet } from "./bet.validator.js";
import { getBetHistory, placeBet } from "./bet.controller.js";

const router = Router();

router.post("/place", authenticateToken, validatePlaceBet, placeBet);
router.get("/history", authenticateToken, getBetHistory);

export default router;
