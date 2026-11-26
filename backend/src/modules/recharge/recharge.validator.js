import mongoose from "mongoose";

const ALLOWED_UPI_METHODS = new Set(["PhonePe", "Google Pay", "Paytm UPI"]);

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

export const validateInitiateRecharge = (req, res, next) => {
    const { amount, method } = req.body ?? {};
    const errors = [];

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 1 || parsedAmount > 500000) {
        errors.push({
            field: "amount",
            message: "Recharge amount must be between ₹1 and ₹5,00,000"
        });
    }

    const normalizedMethod = typeof method === "string" ? method.trim() : "PhonePe";
    if (!ALLOWED_UPI_METHODS.has(normalizedMethod)) {
        errors.push({
            field: "method",
            message: "Payment method must be PhonePe, Google Pay, or Paytm UPI"
        });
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
        method: normalizedMethod
    };

    next();
};

export const validateSubmitUtr = (req, res, next) => {
    const { utr, upiId } = req.body ?? {};
    const errors = [];

    const normalizedUtr = typeof utr === "string" ? utr.trim() : "";
    if (!/^\d{12}$/.test(normalizedUtr)) {
        errors.push({
            field: "utr",
            message: "Please enter a valid 12-digit UTR / Reference number"
        });
    }

    const normalizedUpiId = typeof upiId === "string" ? upiId.trim() : "";
    if (normalizedUpiId.length > 100) {
        errors.push({
            field: "upiId",
            message: "UPI ID must be under 100 characters"
        });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        utr: normalizedUtr,
        upiId: normalizedUpiId
    };

    next();
};
