const ALLOWED_METHODS = new Set(["UPI", "Bank Transfer"]);
const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export const validateCreateWithdraw = (req, res, next) => {
    const {
        amount,
        method,
        upiId,
        accountHolderName,
        bankName,
        accountNumber,
        ifsc,
        saveDetails = true
    } = req.body ?? {};

    const errors = [];

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 100 || parsedAmount > 500000) {
        errors.push({
            field: "amount",
            message: "Minimum withdrawal amount is ₹100 (maximum ₹5,00,000)"
        });
    }

    const normalizedMethod = typeof method === "string" ? method.trim() : "";
    if (!ALLOWED_METHODS.has(normalizedMethod)) {
        errors.push({
            field: "method",
            message: "Withdrawal method must be UPI or Bank Transfer"
        });
    }

    const normalizedHolder =
        typeof accountHolderName === "string" ? accountHolderName.trim() : "";
    const normalizedUpi = typeof upiId === "string" ? upiId.trim() : "";
    const normalizedBank = typeof bankName === "string" ? bankName.trim() : "";
    const normalizedAccount =
        typeof accountNumber === "string" ? accountNumber.replace(/\s+/g, "").trim() : "";
    const normalizedIfsc =
        typeof ifsc === "string" ? ifsc.trim().toUpperCase() : "";

    if (normalizedMethod === "UPI") {
        if (!UPI_REGEX.test(normalizedUpi)) {
            errors.push({
                field: "upiId",
                message: "Please enter a valid UPI ID (e.g. yourname@okaxis)"
            });
        }
        if (normalizedHolder.length > 80) {
            errors.push({
                field: "accountHolderName",
                message: "Account holder name must be under 80 characters"
            });
        }
    } else if (normalizedMethod === "Bank Transfer") {
        if (normalizedHolder.length < 2 || normalizedHolder.length > 80) {
            errors.push({
                field: "accountHolderName",
                message: "Please enter the bank account holder name"
            });
        }
        if (!/^\d{9,18}$/.test(normalizedAccount)) {
            errors.push({
                field: "accountNumber",
                message: "Account number must be 9 to 18 digits"
            });
        }
        if (!IFSC_REGEX.test(normalizedIfsc)) {
            errors.push({
                field: "ifsc",
                message: "Please enter a valid 11-character IFSC code (e.g. HDFC0001245)"
            });
        }
        if (normalizedBank.length > 80) {
            errors.push({
                field: "bankName",
                message: "Bank name must be under 80 characters"
            });
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: errors[0].message,
            errors
        });
    }

    req.body = {
        amount: Math.round(parsedAmount * 100) / 100,
        method: normalizedMethod,
        upiId: normalizedUpi,
        accountHolderName: normalizedHolder,
        bankName: normalizedBank,
        accountNumber: normalizedAccount,
        ifsc: normalizedIfsc,
        saveDetails: Boolean(saveDetails)
    };

    next();
};
