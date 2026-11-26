import { Router } from "express";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { validateCreateWithdraw } from "./withdraw.validator.js";
import { getMyWithdrawals, createWithdrawal } from "./withdraw.controller.js";

const router = Router();

router.get("/my", authenticateToken, getMyWithdrawals);
router.post("/", authenticateToken, validateCreateWithdraw, createWithdrawal);

export default router;
