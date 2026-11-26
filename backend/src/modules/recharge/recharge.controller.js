import { rechargeService } from "./recharge.service.js";

export const getMyRecharges = async (req, res) => {
    try {
        const result = await rechargeService.handleGetMyRecharges(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Recharges retrieved successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve recharges"
        });
    }
};

export const initiateRecharge = async (req, res) => {
    try {
        const session = await rechargeService.handleInitiateRecharge({
            userId: req.user.id,
            amount: req.body.amount,
            method: req.body.method
        });

        return res.status(201).json({
            success: true,
            message: "UPI payment session started. Submit UTR within 5 minutes.",
            data: session
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to initiate UPI recharge"
        });
    }
};

export const submitUtr = async (req, res) => {
    try {
        const updated = await rechargeService.handleSubmitUtr({
            userId: req.user.id,
            rechargeId: req.params.id,
            utr: req.body.utr,
            upiId: req.body.upiId
        });

        return res.status(200).json({
            success: true,
            message: "UTR submitted successfully. Waiting for admin verification.",
            data: updated
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to submit UTR"
        });
    }
};

export const cancelRecharge = async (req, res) => {
    try {
        const cancelled = await rechargeService.handleCancelRecharge({
            userId: req.user.id,
            rechargeId: req.params.id
        });

        return res.status(200).json({
            success: true,
            message: "Recharge session cancelled",
            data: cancelled
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to cancel recharge"
        });
    }
};
