import crypto from "crypto";
import { authRepository } from "../../database/repository/auth.repo.js";
import { withdrawRepository } from "../../database/repository/withdraw.repo.js";

const MIN_WITHDRAW_AMOUNT = 100;

const generateWithdrawOrderId = () => {
    const num = crypto.randomInt(10000000, 99999999);
    return `WDR-${num}`;
};

const maskAccountNumber = (accountNumber = "") => {
    const cleaned = String(accountNumber || "").trim();
    if (!cleaned) return "";
    if (cleaned.length <= 4) return cleaned;
    return `•••• ${cleaned.slice(-4)}`;
};

const formatDateLabel = (dateVal) => {
    if (!dateVal) return "-";
    return new Date(dateVal).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

export const formatWithdrawRecord = (doc) => {
    const populatedUser =
        doc.userId && typeof doc.userId === "object" && doc.userId._id ? doc.userId : null;

    const maskedAccount = maskAccountNumber(doc.accountNumber);

    return {
        id: String(doc._id),
        orderId: doc.orderId,
        userId: populatedUser ? String(populatedUser._id) : doc.userId ? String(doc.userId) : null,
        userName: populatedUser?.name || doc.userName || "Player",
        userPhone:
            populatedUser?.phone !== undefined && populatedUser?.phone !== null
                ? String(populatedUser.phone)
                : doc.userPhone || "",
        amount: Number(doc.amount || 0),
        method: doc.method,
        upiId: doc.upiId || "",
        accountHolderName: doc.accountHolderName || "",
        bankName: doc.bankName || "",
        accountNumber: doc.accountNumber || "",
        maskedAccountNumber: maskedAccount,
        ifsc: doc.method === "Bank Transfer" ? doc.ifsc || "-" : "-",
        destination: doc.destination || (doc.method === "UPI" ? doc.upiId : maskedAccount),
        status: doc.status || "Pending",
        adminNote: doc.adminNote || "",
        processedAt: doc.processedAt || null,
        createdAt: doc.createdAt,
        requestedAt: formatDateLabel(doc.createdAt),
        date: formatDateLabel(doc.createdAt)
    };
};

const extractSavedPayoutDetails = (user) => ({
    upiId: user?.payoutDetails?.upiId || "",
    accountHolderName: user?.payoutDetails?.accountHolderName || "",
    bankName: user?.payoutDetails?.bankName || "",
    accountNumber: user?.payoutDetails?.accountNumber || "",
    ifsc: user?.payoutDetails?.ifsc || ""
});

export const handleGetMyWithdrawals = async (userId) => {
    const user = await authRepository.findUserById(userId);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const records = await withdrawRepository.findByUserId(userId);

    return {
        withdrawals: records.map(formatWithdrawRecord),
        savedPayoutDetails: extractSavedPayoutDetails(user),
        balance: Number(user.amount || 0),
        remainingSpendAmount: Number(user.remainingSpendAmount || 0),
        totalDeposits: Number(user.totalDeposits || 0),
        minWithdrawAmount: MIN_WITHDRAW_AMOUNT
    };
};

export const handleCreateWithdrawal = async ({
    userId,
    amount,
    method,
    upiId,
    accountHolderName,
    bankName,
    accountNumber,
    ifsc,
    saveDetails
}) => {
    const user = await authRepository.findUserById(userId);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.status === "Blocked") {
        const error = new Error("Your account is suspended and cannot request withdrawals");
        error.statusCode = 403;
        throw error;
    }

    const currentBalance = Number(user.amount || 0);
    if (currentBalance < MIN_WITHDRAW_AMOUNT) {
        const error = new Error(
            `Minimum wallet balance of ₹${MIN_WITHDRAW_AMOUNT} is required to withdraw (current: ₹${currentBalance.toLocaleString("en-IN")})`
        );
        error.statusCode = 400;
        throw error;
    }

    if (amount < MIN_WITHDRAW_AMOUNT) {
        const error = new Error(`Minimum withdrawal amount is ₹${MIN_WITHDRAW_AMOUNT}`);
        error.statusCode = 400;
        throw error;
    }

    const remainingSpendAmount = Math.max(0, Number(user.remainingSpendAmount || 0));
    if (remainingSpendAmount > 0) {
        const error = new Error(
            `Please bet ₹${remainingSpendAmount.toLocaleString("en-IN")} more in games before withdrawing. All deposited money must be spent in games first.`
        );
        error.statusCode = 400;
        throw error;
    }

    if (currentBalance < amount) {
        const error = new Error(
            `Insufficient wallet balance (available: ₹${currentBalance.toLocaleString("en-IN")})`
        );
        error.statusCode = 400;
        throw error;
    }

    const updatedUser = await authRepository.deductUserBalance(userId, amount);
    if (!updatedUser) {
        const error = new Error("Insufficient wallet balance");
        error.statusCode = 400;
        throw error;
    }

    const maskedAccount = maskAccountNumber(accountNumber);
    const destination =
        method === "UPI"
            ? upiId
            : `${bankName ? `${bankName} ` : ""}${maskedAccount}`.trim();

    let created;
    try {
        created = await withdrawRepository.createWithdraw({
            userId: user._id,
            userPhone: String(user.phone || ""),
            userName: user.name || "",
            orderId: generateWithdrawOrderId(),
            amount,
            method,
            upiId: method === "UPI" ? upiId : "",
            accountHolderName: accountHolderName || user.name || "",
            bankName: method === "Bank Transfer" ? bankName : "",
            accountNumber: method === "Bank Transfer" ? accountNumber : "",
            ifsc: method === "Bank Transfer" ? ifsc : "",
            destination,
            status: "Pending"
        });
    } catch (err) {
        await authRepository.creditUserBalance(userId, amount);
        throw err;
    }

    let finalUser = updatedUser;
    if (saveDetails) {
        const payoutPatch =
            method === "UPI"
                ? {
                      upiId,
                      ...(accountHolderName ? { accountHolderName } : {})
                  }
                : {
                      accountHolderName,
                      bankName,
                      accountNumber,
                      ifsc
                  };
        const savedUser = await authRepository.updateUserPayoutDetails(userId, payoutPatch);
        if (savedUser) {
            finalUser = savedUser;
        }
    }

    return {
        withdrawal: formatWithdrawRecord(created),
        balance: Number(finalUser.amount || 0),
        remainingSpendAmount: Number(finalUser.remainingSpendAmount || 0),
        savedPayoutDetails: extractSavedPayoutDetails(finalUser)
    };
};

export const withdrawService = {
    handleGetMyWithdrawals,
    handleCreateWithdrawal,
    formatWithdrawRecord
};

export default withdrawService;
