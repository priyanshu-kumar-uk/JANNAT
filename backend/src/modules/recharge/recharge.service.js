import crypto from "crypto";
import { ENV } from "../../config/env.config.js";
import { authRepository } from "../../database/repository/auth.repo.js";
import { rechargeRepository } from "../../database/repository/recharge.repo.js";

const buildUpiPaymentLink = ({ merchantUpiId, merchantName, amount, orderId }) => {
    const params = new URLSearchParams({
        pa: merchantUpiId,
        pn: merchantName,
        am: Number(amount).toFixed(2),
        cu: "INR",
        tr: orderId,
        tn: `Recharge ${orderId}`
    });
    return `upi://pay?${params.toString()}`;
};

const generateOrderId = () => {
    const num = crypto.randomInt(10000000, 99999999);
    return `RC${num}`;
};

export const formatRechargeRecord = (doc, now = new Date()) => {
    const populatedUser = doc.userId && typeof doc.userId === "object" && doc.userId._id ? doc.userId : null;
    const expiresAtMs = doc.expiresAt ? new Date(doc.expiresAt).getTime() : 0;
    const remainingSeconds =
        doc.status === "Awaiting_UTR" && expiresAtMs > now.getTime()
            ? Math.ceil((expiresAtMs - now.getTime()) / 1000)
            : 0;

    const merchantUpiId = doc.merchantUpiId || ENV.MERCHANT_UPI_ID;

    return {
        id: String(doc._id),
        orderId: doc.orderId,
        userId: populatedUser ? String(populatedUser._id) : doc.userId ? String(doc.userId) : null,
        userName: populatedUser?.name || doc.userName || "Player",
        userPhone:
            populatedUser?.phone !== undefined && populatedUser?.phone !== null
                ? String(populatedUser.phone)
                : doc.userPhone || "Manual Entry",
        amount: Number(doc.amount || 0),
        method: doc.method || "PhonePe",
        merchantUpiId,
        merchantName: ENV.MERCHANT_NAME,
        upiId: doc.upiId || "",
        utr: doc.utr || "",
        status: doc.status,
        expiresAt: doc.expiresAt,
        remainingSeconds,
        utrSubmittedAt: doc.utrSubmittedAt,
        verifiedAt: doc.verifiedAt,
        adminNote: doc.adminNote || "",
        upiLink: buildUpiPaymentLink({
            merchantUpiId,
            merchantName: ENV.MERCHANT_NAME,
            amount: doc.amount,
            orderId: doc.orderId
        }),
        createdAt: doc.createdAt,
        date: doc.createdAt
            ? new Date(doc.createdAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
              })
            : "-"
    };
};

export const handleGetMyRecharges = async (userId) => {
    const now = new Date();
    await rechargeRepository.expireStaleAwaitingRecharges(userId, now);
    const records = await rechargeRepository.findByUserId(userId);
    const formatted = records.map((rec) => formatRechargeRecord(rec, now));
    const activeSession = formatted.find((rec) => rec.status === "Awaiting_UTR" && rec.remainingSeconds > 0) || null;

    return {
        recharges: formatted,
        activeSession,
        merchantConfig: {
            upiId: ENV.MERCHANT_UPI_ID,
            name: ENV.MERCHANT_NAME,
            windowSeconds: Math.floor(ENV.RECHARGE_UTR_WINDOW_MS / 1000)
        }
    };
};

export const handleInitiateRecharge = async ({ userId, amount, method }) => {
    const user = await authRepository.findUserById(userId);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.status === "Blocked") {
        const error = new Error("Your account is suspended and cannot initiate recharges");
        error.statusCode = 403;
        throw error;
    }

    const now = new Date();
    await rechargeRepository.expireOtherAwaitingByUser(userId);

    const expiresAt = new Date(now.getTime() + ENV.RECHARGE_UTR_WINDOW_MS);
    const created = await rechargeRepository.createRecharge({
        userId: user._id,
        userPhone: String(user.phone || ""),
        userName: user.name || "",
        orderId: generateOrderId(),
        amount,
        method,
        merchantUpiId: ENV.MERCHANT_UPI_ID,
        status: "Awaiting_UTR",
        expiresAt
    });

    return formatRechargeRecord(created, now);
};

export const handleSubmitUtr = async ({ userId, rechargeId, utr, upiId }) => {
    const now = new Date();
    await rechargeRepository.expireStaleAwaitingRecharges(userId, now);

    const existing = await rechargeRepository.findByIdAndUser(rechargeId, userId);
    if (!existing) {
        const error = new Error("Recharge session not found");
        error.statusCode = 404;
        throw error;
    }

    if (existing.status === "Expired" || new Date(existing.expiresAt).getTime() <= now.getTime()) {
        const error = new Error("The 5-minute payment window has expired. Please start a new recharge.");
        error.statusCode = 410;
        throw error;
    }

    if (existing.status !== "Awaiting_UTR") {
        const error = new Error(`UTR already submitted (current status: ${existing.status})`);
        error.statusCode = 409;
        throw error;
    }

    const duplicate = await rechargeRepository.findActiveUtrDuplicate(utr, rechargeId);
    if (duplicate) {
        const error = new Error("This UTR number has already been submitted for another recharge.");
        error.statusCode = 409;
        throw error;
    }

    try {
        const updated = await rechargeRepository.submitUtrForRecharge(rechargeId, userId, {
            utr,
            upiId,
            now
        });

        if (!updated) {
            const error = new Error("The 5-minute payment window has expired. Please start a new recharge.");
            error.statusCode = 410;
            throw error;
        }

        return formatRechargeRecord(updated, now);
    } catch (err) {
        if (err?.code === 11000) {
            const error = new Error("This UTR number has already been submitted for another recharge.");
            error.statusCode = 409;
            throw error;
        }
        throw err;
    }
};

export const handleCancelRecharge = async ({ userId, rechargeId }) => {
    const existing = await rechargeRepository.findByIdAndUser(rechargeId, userId);
    if (!existing) {
        const error = new Error("Recharge session not found");
        error.statusCode = 404;
        throw error;
    }

    if (existing.status !== "Awaiting_UTR") {
        return formatRechargeRecord(existing, new Date());
    }

    const updated = await rechargeRepository.cancelAwaitingRecharge(rechargeId, userId);
    return formatRechargeRecord(updated || existing, new Date());
};

export const rechargeService = {
    handleGetMyRecharges,
    handleInitiateRecharge,
    handleSubmitUtr,
    handleCancelRecharge,
    formatRechargeRecord
};

export default rechargeService;
