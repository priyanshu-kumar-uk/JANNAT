const sanitizePhone = (rawPhone) => {
    if (!rawPhone) return null;
    const digitsOnly = String(rawPhone).replace(/\D/g, "");
    if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
        return digitsOnly.slice(2);
    }
    if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) {
        return digitsOnly.slice(1);
    }
    return digitsOnly;
};

export const validateRegister = (req, res, next) => {
    const { name, fullName, phone, mobileNumber, password, referCode } = req.body;
    const errors = [];

    const rawName = name || fullName;
    if (!rawName || typeof rawName !== "string" || rawName.trim().length < 2) {
        errors.push({ field: "name", message: "Name must be at least 2 characters long" });
    }

    const rawPhone = phone || mobileNumber;
    const cleanedPhone = sanitizePhone(rawPhone);
    if (!cleanedPhone || cleanedPhone.length !== 10) {
        errors.push({ field: "phone", message: "A valid 10-digit mobile number is required" });
    }

    if (!password || typeof password !== "string" || password.length < 6) {
        errors.push({ field: "password", message: "Password must be at least 6 characters long" });
    }

    if (referCode && typeof referCode === "string" && referCode.trim().length > 20) {
        errors.push({ field: "referCode", message: "Referral code must not exceed 20 characters" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        name: rawName.trim(),
        phone: Number(cleanedPhone),
        password,
        referCode: referCode && typeof referCode === "string" ? referCode.trim() : undefined
    };

    next();
};

export const validateLogin = (req, res, next) => {
    const { phone, mobileNumber, password } = req.body;
    const errors = [];

    const rawPhone = phone || mobileNumber;
    const cleanedPhone = sanitizePhone(rawPhone);
    if (!cleanedPhone || cleanedPhone.length !== 10) {
        errors.push({ field: "phone", message: "A valid 10-digit mobile number is required" });
    }

    if (!password || typeof password !== "string") {
        errors.push({ field: "password", message: "Password is required" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body = {
        phone: Number(cleanedPhone),
        password,
        rememberMe: req.body.rememberMe !== undefined ? Boolean(req.body.rememberMe) : true
    };

    next();
};
