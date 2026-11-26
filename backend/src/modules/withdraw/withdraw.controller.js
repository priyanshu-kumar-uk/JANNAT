import { withdrawService } from "./withdraw.service.js";

export const getMyWithdrawals = async (req, res) => {
    try {
        const result = await withdrawService.handleGetMyWithdrawals(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Withdrawals retrieved successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve withdrawals"
        });
    }
};

export const createWithdrawal = async (req, res) => {
    try {
        const result = await withdrawService.handleCreateWithdrawal({
            userId: req.user.id,
            ...req.body
        });
        return res.status(201).json({
            success: true,
            message: "Withdrawal request submitted successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to submit withdrawal request"
        });
    }
};
