import mongoose from "mongoose";

export const validateUserIdParam = (req, res, next) => {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }
    next();
};

export const validateAdjustBalance = (req, res, next) => {
    const { amount, mode } = req.body ?? {};
    const errors = [];

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        errors.push({ field: "amount", message: "Adjustment amount must be greater than 0" });
    }

    const normalizedMode = typeof mode === "string" ? mode.trim().toLowerCase() : "credit";
    if (normalizedMode !== "credit" && normalizedMode !== "debit") {
        errors.push({ field: "mode", message: "Mode must be either 'credit' or 'debit'" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        amount: parsedAmount,
        mode: normalizedMode
    };

    next();
};

export const validateUpdateUserStatus = (req, res, next) => {
    const { status } = req.body ?? {};
    if (status !== undefined && status !== "Active" && status !== "Blocked") {
        return res.status(400).json({
            success: false,
            message: "Status must be either 'Active' or 'Blocked'"
        });
    }

    req.body = { status };
    next();
};

export const validateRechargeIdParam = (req, res, next) => {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid recharge ID"
        });
    }
    next();
};

export const validateCreateAdminRecharge = (req, res, next) => {
    const { amount, upiId, utr, userPhone } = req.body ?? {};
    const errors = [];

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        errors.push({ field: "amount", message: "Amount must be greater than 0" });
    }

    const normalizedUpiId = typeof upiId === "string" ? upiId.trim() : "";
    if (!normalizedUpiId) {
        errors.push({ field: "upiId", message: "UPI ID is required" });
    }

    const normalizedUtr = typeof utr === "string" ? utr.trim() : "";
    if (!/^\d{12}$/.test(normalizedUtr)) {
        errors.push({ field: "utr", message: "UTR number must be 12 digits" });
    }

    const normalizedPhone = typeof userPhone === "string" ? userPhone.trim().replace(/\D/g, "") : "";
    if (userPhone && normalizedPhone.length !== 10) {
        errors.push({ field: "userPhone", message: "Player phone must be a valid 10-digit number" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        amount: Math.round(parsedAmount * 100) / 100,
        upiId: normalizedUpiId,
        utr: normalizedUtr,
        userPhone: normalizedPhone
    };
    next();
};

export const validateUpdateRechargeStatus = (req, res, next) => {
    const { status, note } = req.body ?? {};
    if (status !== "Verified" && status !== "Rejected") {
        return res.status(400).json({
            success: false,
            message: "Status must be either 'Verified' or 'Rejected'"
        });
    }

    req.body = {
        status,
        note: typeof note === "string" ? note.trim() : ""
    };
    next();
};

export const validateWithdrawIdParam = (req, res, next) => {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid withdrawal ID"
        });
    }
    next();
};

export const validateUpdateWithdrawStatus = (req, res, next) => {
    const { status, note } = req.body ?? {};
    if (status !== "Pending" && status !== "Approved" && status !== "Rejected") {
        return res.status(400).json({
            success: false,
            message: "Status must be 'Pending', 'Approved', or 'Rejected'"
        });
    }

    req.body = {
        status,
        note: typeof note === "string" ? note.trim() : ""
    };
    next();
};
