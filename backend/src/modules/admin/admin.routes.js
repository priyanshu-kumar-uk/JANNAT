import { Router } from "express";
import {
    validateUserIdParam,
    validateAdjustBalance,
    validateUpdateUserStatus,
    validateRechargeIdParam,
    validateCreateAdminRecharge,
    validateUpdateRechargeStatus,
    validateWithdrawIdParam,
    validateUpdateWithdrawStatus
} from "./admin.validator.js";
import {
    getUsers,
    adjustUserBalance,
    updateUserStatus,
    getRecharges,
    createRecharge,
    updateRechargeStatus,
    deleteRecharge,
    getWithdrawals,
    updateWithdrawStatus
} from "./admin.controller.js";

const router = Router();

router.get("/users", getUsers);
router.patch("/users/:id/balance", validateUserIdParam, validateAdjustBalance, adjustUserBalance);
router.patch("/users/:id/status", validateUserIdParam, validateUpdateUserStatus, updateUserStatus);

router.get("/recharges", getRecharges);
router.post("/recharges", validateCreateAdminRecharge, createRecharge);
router.patch("/recharges/:id/status", validateRechargeIdParam, validateUpdateRechargeStatus, updateRechargeStatus);
router.delete("/recharges/:id", validateRechargeIdParam, deleteRecharge);

router.get("/withdrawals", getWithdrawals);
router.patch("/withdrawals/:id/status", validateWithdrawIdParam, validateUpdateWithdrawStatus, updateWithdrawStatus);

export default router;
