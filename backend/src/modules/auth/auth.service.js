import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { authRepository } from "../../database/repository/auth.repo.js";
import { ENV } from "../../config/env.config.js";

const generateReferCode = () => {
    return crypto.randomBytes(3).toString("hex").toUpperCase();
};

export const handleRegister = async ({ name, phone, password, referCode }) => {
    const existingUser = await authRepository.findUserByPhone(phone);
    if (existingUser) {
        const error = new Error("Phone number is already registered");
        error.statusCode = 409;
        throw error;
    }

    const salt = await bcrypt.genSalt(ENV.BCRYPT_SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);

    const assignedReferCode = referCode && referCode.trim() ? referCode.trim().toUpperCase() : generateReferCode();

    const createdUser = await authRepository.createUser({
        name: name.trim(),
        phone,
        password: hashedPassword,
        referCode: assignedReferCode
    });

    const token = jwt.sign(
        { id: createdUser._id, phone: createdUser.phone },
        ENV.JWT_SECRET,
        { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    return {
        user: {
            _id: createdUser._id,
            name: createdUser.name,
            phone: createdUser.phone,
            referCode: createdUser.referCode,
            createdAt: createdUser.createdAt
        },
        token
    };
};

export const handleLogin = async ({ phone, password }) => {
    const user = await authRepository.findUserByPhone(phone);
    if (!user) {
        const error = new Error("Invalid phone number or password");
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        const error = new Error("Invalid phone number or password");
        error.statusCode = 401;
        throw error;
    }

    if (user.status === "Blocked") {
        const error = new Error("Your account has been suspended by admin");
        error.statusCode = 403;
        throw error;
    }

    const token = jwt.sign(
        { id: user._id, phone: user.phone },
        ENV.JWT_SECRET,
        { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    return {
        user: {
            _id: user._id,
            name: user.name,
            phone: user.phone,
            referCode: user.referCode,
            createdAt: user.createdAt
        },
        token
    };
};

export const handleGetProfile = async (userId) => {
    const user = await authRepository.findUserById(userId);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    return user;
};

export const handleLogout = async () => {
    return { success: true };
};

export const handleVerifyToken = (token) => {
    try {
        return jwt.verify(token, ENV.JWT_SECRET);
    } catch {
        const error = new Error("Invalid or expired token");
        error.statusCode = 401;
        throw error;
    }
};

export const authService = {
    handleRegister,
    handleLogin,
    handleLogout,
    handleGetProfile,
    handleVerifyToken
};

export default authService;
