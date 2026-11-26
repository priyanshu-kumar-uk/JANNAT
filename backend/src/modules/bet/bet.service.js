import { generatePeriodId } from "../../database/models/period.model.js";
import { authRepository } from "../../database/repository/auth.repo.js";
import { betRepo } from "../../database/repository/bet.repo.js";
import { periodRepo } from "../../database/repository/period.repo.js";
import { BET_LOCK_SECONDS, settleExpiredPeriods } from "../parity/period.service.js";

const BET_HISTORY_TTL_MS = 48 * 60 * 60 * 1000;

export const handlePlaceBet = async ({ userId, betamount, betOn, periodNo }) => {
    const now = new Date();
    const currentPeriodId = generatePeriodId(now);
    if (Number(periodNo) !== currentPeriodId) {
        const error = new Error("This betting period has closed");
        error.statusCode = 400;
        throw error;
    }

    const remainingSeconds = 60 - now.getSeconds();
    if (remainingSeconds <= BET_LOCK_SECONDS) {
        const error = new Error(`Betting is locked for the last ${BET_LOCK_SECONDS} seconds of this period`);
        error.statusCode = 400;
        throw error;
    }

    const period = await periodRepo.ensurePeriod(currentPeriodId);
    if (period.result !== null) {
        const error = new Error("Result already declared for this period");
        error.statusCode = 400;
        throw error;
    }

    const updatedUser = await authRepository.deductUserBalance(userId, betamount);
    if (!updatedUser) {
        const existingUser = await authRepository.findUserById(userId);
        const error = new Error(existingUser ? "Insufficient wallet balance" : "User not found");
        error.statusCode = existingUser ? 400 : 404;
        throw error;
    }

    try {
        const bet = await betRepo.createBet({
            user: userId,
            betamount,
            betOn,
            periodNo: currentPeriodId
        });

        const spentUser = await authRepository.reduceRemainingSpend(userId, betamount);

        return {
            bet,
            balance: updatedUser.amount,
            remainingSpendAmount: Number(spentUser?.remainingSpendAmount ?? 0)
        };
    } catch (err) {
        // Restore deducted balance if persisting the bet fails
        await authRepository.creditUserBalance(userId, betamount);
        throw err;
    }
};

export const handleGetBetHistory = async (userId) => {
    await settleExpiredPeriods();
    const since = new Date(Date.now() - BET_HISTORY_TTL_MS);
    return await betRepo.getBets(userId, since);
};

export const betService = {
    handlePlaceBet,
    handleGetBetHistory
};

export default betService;
