import { adminService } from "./admin.service.js";

export const getUsers = async (req, res) => {
    try {
        const users = await adminService.handleGetAllUsers();
        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: users
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve users"
        });
    }
};

export const adjustUserBalance = async (req, res) => {
    try {
        const updatedUser = await adminService.handleAdjustUserBalance({
            userId: req.params.id,
            amount: req.body.amount,
            mode: req.body.mode
        });

        return res.status(200).json({
            success: true,
            message: "User balance updated successfully",
            data: updatedUser
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to update user balance"
        });
    }
};

export const updateUserStatus = async (req, res) => {
    try {
        const updatedUser = await adminService.handleUpdateUserStatus({
            userId: req.params.id,
            status: req.body.status
        });

        return res.status(200).json({
            success: true,
            message: `User marked as ${updatedUser.status}`,
            data: updatedUser
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to update user status"
        });
    }
};

export const getRecharges = async (req, res) => {
    try {
        const recharges = await adminService.handleGetAllRecharges();
        return res.status(200).json({
            success: true,
            message: "Recharges retrieved successfully",
            data: recharges
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve recharges"
        });
    }
};

export const createRecharge = async (req, res) => {
    try {
        const record = await adminService.handleCreateAdminRecharge(req.body);
        return res.status(201).json({
            success: true,
            message: "Recharge record added successfully",
            data: record
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to create recharge record"
        });
    }
};

export const updateRechargeStatus = async (req, res) => {
    try {
        const updated = await adminService.handleUpdateRechargeStatus({
            rechargeId: req.params.id,
            status: req.body.status,
            note: req.body.note
        });
        return res.status(200).json({
            success: true,
            message: `Recharge marked as ${updated.status}`,
            data: updated
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to update recharge status"
        });
    }
};

export const deleteRecharge = async (req, res) => {
    try {
        const deleted = await adminService.handleDeleteRecharge(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Recharge record deleted",
            data: deleted
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to delete recharge record"
        });
    }
};

export const getWithdrawals = async (req, res) => {
    try {
        const withdrawals = await adminService.handleGetAllWithdrawals();
        return res.status(200).json({
            success: true,
            message: "Withdrawals retrieved successfully",
            data: withdrawals
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve withdrawals"
        });
    }
};

export const updateWithdrawStatus = async (req, res) => {
    try {
        const updated = await adminService.handleUpdateWithdrawStatus({
            withdrawId: req.params.id,
            status: req.body.status,
            note: req.body.note
        });
        return res.status(200).json({
            success: true,
            message: `Withdrawal marked as ${updated.status}`,
            data: updated
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to update withdrawal status"
        });
    }
};
