import { Router } from "express";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import {
    validateInitiateRecharge,
    validateRechargeIdParam,
    validateSubmitUtr
} from "./recharge.validator.js";
import {
    getMyRecharges,
    initiateRecharge,
    submitUtr,
    cancelRecharge
} from "./recharge.controller.js";

const router = Router();

router.get("/my", authenticateToken, getMyRecharges);
router.post("/initiate", authenticateToken, validateInitiateRecharge, initiateRecharge);
router.post("/:id/utr", authenticateToken, validateRechargeIdParam, validateSubmitUtr, submitUtr);
router.post("/:id/cancel", authenticateToken, validateRechargeIdParam, cancelRecharge);

export default router;
