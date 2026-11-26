import { authService } from "./auth.service.js";

const getCookieOptions = (maxAge) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    ...(maxAge ? { maxAge } : {})
});

export const register = async (req, res) => {
    try {
        const result = await authService.handleRegister(req.body);
        res.cookie("token", result.token, getCookieOptions(7 * 24 * 60 * 60 * 1000));
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to register user"
        });
    }
};

export const login = async (req, res) => {
    try {
        const result = await authService.handleLogin(req.body);
        const rememberMe = req.body.rememberMe !== false;
        const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : undefined;
        res.cookie("token", result.token, getCookieOptions(maxAge));
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to login"
        });
    }
};

export const logout = async (req, res) => {
    try {
        await authService.handleLogout();
        res.clearCookie("token", getCookieOptions());
        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to logout"
        });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await authService.handleGetProfile(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: user
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to retrieve profile"
        });
    }
};
