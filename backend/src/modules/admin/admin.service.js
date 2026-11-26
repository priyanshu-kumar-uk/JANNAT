import crypto from "crypto";
import { authRepository } from "../../database/repository/auth.repo.js";
import { betRepo } from "../../database/repository/bet.repo.js";
import { rechargeRepository } from "../../database/repository/recharge.repo.js";
import { withdrawRepository } from "../../database/repository/withdraw.repo.js";
import { formatRechargeRecord } from "../recharge/recharge.service.js";
import { formatWithdrawRecord } from "../withdraw/withdraw.service.js";

const formatDepositEntry = (entry) => ({
    id: String(entry._id || ""),
    amount: Number(entry.amount || 0),
    method: entry.method || "Manual",
    upiId: entry.upiId || "",
    utr: entry.utr || "",
    status: entry.status || "Verified",
    note: entry.note || "",
    createdAt: entry.createdAt,
    date: entry.createdAt
        ? new Date(entry.createdAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit"
          })
        : "-"
});

const formatAdminUser = (userDoc, totalBets = 0) => {
    const totalDeposits = Number(userDoc.totalDeposits || 0);
    const depositHistory = Array.isArray(userDoc.depositHistory)
        ? [...userDoc.depositHistory]
              .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
              .map(formatDepositEntry)
        : [];

    return {
        id: String(userDoc._id),
        _id: String(userDoc._id),
        name: userDoc.name || "Unknown",
        phone: userDoc.phone !== undefined && userDoc.phone !== null ? String(userDoc.phone) : "",
        referCode: userDoc.referCode || "-",
        referredBy: userDoc.referedBy?.referCode || userDoc.referedBy?.name || "-",
        amount: Number(userDoc.amount || 0),
        totalBets: Number(totalBets || 0),
        totalDeposits,
        totalRecharged: totalDeposits,
        depositHistory,
        status: userDoc.status || "Active",
        createdAt: userDoc.createdAt,
        joinedAt: userDoc.createdAt
            ? new Date(userDoc.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
              })
            : "-"
    };
};

export const handleGetAllUsers = async () => {
    const [users, betTotals] = await Promise.all([
        authRepository.findAllUsers(),
        betRepo.getTotalBetsByUsers()
    ]);

    const betTotalsMap = new Map(
        betTotals.map((entry) => [String(entry._id), Number(entry.totalBets || 0)])
    );

    return users.map((userDoc) =>
        formatAdminUser(userDoc, betTotalsMap.get(String(userDoc._id)) || 0)
    );
};

export const handleAdjustUserBalance = async ({ userId, amount, mode }) => {
    let updatedUser = null;

    if (mode === "credit") {
        updatedUser = await authRepository.recordUserDeposit(userId, {
            amount,
            method: "Admin Credit",
            status: "Verified",
            note: "Manual balance credit by admin"
        });
        if (!updatedUser) {
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }
    } else {
        updatedUser = await authRepository.deductUserBalance(userId, amount);
        if (!updatedUser) {
            const existingUser = await authRepository.findUserById(userId);
            const error = new Error(
                existingUser
                    ? `Insufficient wallet balance (current: ₹${Number(existingUser.amount || 0).toLocaleString("en-IN")})`
                    : "User not found"
            );
            error.statusCode = existingUser ? 400 : 404;
            throw error;
        }
    }

    const [hydratedUser, totalBets] = await Promise.all([
        authRepository.findUserByIdForAdmin(updatedUser._id),
        betRepo.getTotalBetsByUserId(updatedUser._id)
    ]);

    return formatAdminUser(hydratedUser || updatedUser, totalBets);
};

export const handleUpdateUserStatus = async ({ userId, status }) => {
    const existingUser = await authRepository.findUserById(userId);
    if (!existingUser) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const currentStatus = existingUser.status || "Active";
    const nextStatus = status || (currentStatus === "Active" ? "Blocked" : "Active");

    const [updatedUser, totalBets] = await Promise.all([
        authRepository.updateUserStatusById(userId, nextStatus),
        betRepo.getTotalBetsByUserId(existingUser._id)
    ]);

    return formatAdminUser(updatedUser, totalBets);
};

export const handleGetAllRecharges = async () => {
    const now = new Date();
    await rechargeRepository.expireStaleAwaitingRecharges(null, now);
    const recharges = await rechargeRepository.findAllForAdmin();
    return recharges.map((doc) => formatRechargeRecord(doc, now));
};

export const handleCreateAdminRecharge = async ({ amount, upiId, utr, userPhone }) => {
    const duplicate = await rechargeRepository.findActiveUtrDuplicate(utr);
    if (duplicate) {
        const error = new Error("A verified or pending recharge with this UTR already exists");
        error.statusCode = 409;
        throw error;
    }

    let matchedUser = null;
    if (userPhone) {
        matchedUser = await authRepository.findUserByPhone(Number(userPhone));
        if (!matchedUser) {
            const error = new Error(`No registered player found with phone ${userPhone}`);
            error.statusCode = 404;
            throw error;
        }
    }

    const now = new Date();
    const orderId = `RC${crypto.randomInt(10000000, 99999999)}`;

    const created = await rechargeRepository.createRecharge({
        userId: matchedUser ? matchedUser._id : null,
        userPhone: matchedUser ? String(matchedUser.phone) : "Manual Entry",
        userName: matchedUser ? matchedUser.name : "Manual Entry",
        orderId,
        amount,
        method: "Manual",
        upiId,
        utr,
        status: "Verified",
        expiresAt: now,
        utrSubmittedAt: now,
        verifiedAt: now,
        adminNote: "Manually recorded by admin"
    });

    if (matchedUser) {
        await authRepository.recordUserDeposit(matchedUser._id, {
            amount,
            method: "Manual",
            upiId,
            utr,
            status: "Verified",
            note: `Manual recharge ${orderId} verified by admin`
        });
    }

    const hydrated = await rechargeRepository.findById(created._id);
    return formatRechargeRecord(hydrated || created, now);
};

export const handleUpdateRechargeStatus = async ({ rechargeId, status, note }) => {
    const existing = await rechargeRepository.findById(rechargeId);
    if (!existing) {
        const error = new Error("Recharge record not found");
        error.statusCode = 404;
        throw error;
    }

    if (existing.status === "Verified") {
        const error = new Error("This recharge has already been verified and credited");
        error.statusCode = 409;
        throw error;
    }

    if (existing.status === "Awaiting_UTR" || existing.status === "Expired") {
        const error = new Error("Cannot verify or reject a recharge without a submitted UTR");
        error.statusCode = 400;
        throw error;
    }

    const now = new Date();
    const updateFields = {
        status,
        ...(note ? { adminNote: note } : {}),
        ...(status === "Verified" ? { verifiedAt: now } : { verifiedAt: null })
    };

    const updated = await rechargeRepository.updateStatusAtomically(
        rechargeId,
        ["Pending", "Rejected"],
        updateFields
    );

    if (!updated) {
        const error = new Error("Recharge status was already updated by another action");
        error.statusCode = 409;
        throw error;
    }

    if (status === "Verified" && updated.userId) {
        const targetUserId = updated.userId._id || updated.userId;
        const creditedUser = await authRepository.recordUserDeposit(targetUserId, {
            amount: updated.amount,
            method: updated.method || "UPI",
            upiId: updated.upiId || updated.merchantUpiId || "",
            utr: updated.utr || "",
            status: "Verified",
            note: `UPI recharge ${updated.orderId} verified by admin`
        });

        if (!creditedUser) {
            await rechargeRepository.updateStatusAtomically(rechargeId, ["Verified"], {
                status: existing.status,
                verifiedAt: null
            });
            const error = new Error("Associated user account was not found");
            error.statusCode = 404;
            throw error;
        }
    }

    const refreshed = await rechargeRepository.findById(rechargeId);
    return formatRechargeRecord(refreshed || updated, now);
};

export const handleDeleteRecharge = async (rechargeId) => {
    const deleted = await rechargeRepository.deleteById(rechargeId);
    if (!deleted) {
        const error = new Error("Recharge record not found");
        error.statusCode = 404;
        throw error;
    }
    return { id: String(deleted._id), orderId: deleted.orderId };
};

export const handleGetAllWithdrawals = async () => {
    const withdrawals = await withdrawRepository.findAllForAdmin();
    return withdrawals.map(formatWithdrawRecord);
};

export const handleUpdateWithdrawStatus = async ({ withdrawId, status, note }) => {
    const existing = await withdrawRepository.findById(withdrawId);
    if (!existing) {
        const error = new Error("Withdrawal request not found");
        error.statusCode = 404;
        throw error;
    }

    if (existing.status === status) {
        return formatWithdrawRecord(existing);
    }

    const now = new Date();
    const targetUserId = existing.userId?._id || existing.userId;
    const wasHeld = existing.status !== "Rejected";
    const willBeHeld = status !== "Rejected";

    const updateFields = {
        status,
        processedAt: status === "Pending" ? null : now,
        ...(note ? { adminNote: note } : {})
    };

    if (!wasHeld && willBeHeld) {
        if (targetUserId) {
            const deducted = await authRepository.deductUserBalance(targetUserId, existing.amount);
            if (!deducted) {
                const error = new Error("User has insufficient wallet balance to reopen this withdrawal");
                error.statusCode = 400;
                throw error;
            }
        }

        const updated = await withdrawRepository.updateStatusAtomically(
            withdrawId,
            [existing.status],
            updateFields
        );

        if (!updated) {
            if (targetUserId) {
                await authRepository.creditUserBalance(targetUserId, existing.amount);
            }
            const error = new Error("Withdrawal status was already updated by another action");
            error.statusCode = 409;
            throw error;
        }

        return formatWithdrawRecord(updated);
    }

    const updated = await withdrawRepository.updateStatusAtomically(
        withdrawId,
        [existing.status],
        updateFields
    );

    if (!updated) {
        const error = new Error("Withdrawal status was already updated by another action");
        error.statusCode = 409;
        throw error;
    }

    if (wasHeld && !willBeHeld && targetUserId) {
        const refundedUser = await authRepository.creditUserBalance(targetUserId, existing.amount);
        if (!refundedUser) {
            await withdrawRepository.updateStatusAtomically(withdrawId, [status], {
                status: existing.status,
                processedAt: existing.processedAt || null
            });
            const error = new Error("Associated user account was not found");
            error.statusCode = 404;
            throw error;
        }
    }

    const refreshed = await withdrawRepository.findById(withdrawId);
    return formatWithdrawRecord(refreshed || updated);
};

export const adminService = {
    handleGetAllUsers,
    handleAdjustUserBalance,
    handleUpdateUserStatus,
    handleGetAllRecharges,
    handleCreateAdminRecharge,
    handleUpdateRechargeStatus,
    handleDeleteRecharge,
    handleGetAllWithdrawals,
    handleUpdateWithdrawStatus
};

export default adminService;
