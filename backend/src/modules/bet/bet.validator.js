const ALLOWED_BET_SELECTIONS = new Set([
    "GREEN",
    "VIOLET",
    "RED",
    "BIG",
    "SMALL",
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9"
]);

export const validatePlaceBet = (req, res, next) => {
    const { betamount, amount, betOn, periodNo } = req.body ?? {};
    const errors = [];

    const rawAmount = betamount !== undefined ? betamount : amount;
    const parsedAmount = Number(rawAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
        errors.push({ field: "betamount", message: "Bet amount must be at least 1" });
    }

    const normalizedBetOn =
        betOn !== undefined && betOn !== null ? String(betOn).trim().toUpperCase() : "";
    if (!normalizedBetOn || !ALLOWED_BET_SELECTIONS.has(normalizedBetOn)) {
        errors.push({
            field: "betOn",
            message: "Valid bet selection is required (GREEN, VIOLET, RED, BIG, SMALL, or 0-9)"
        });
    }

    const parsedPeriodNo = Number(periodNo);
    if (!Number.isInteger(parsedPeriodNo) || parsedPeriodNo <= 0) {
        errors.push({ field: "periodNo", message: "A valid period number is required" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        betamount: parsedAmount,
        betOn: normalizedBetOn,
        periodNo: parsedPeriodNo
    };

    next();
};
