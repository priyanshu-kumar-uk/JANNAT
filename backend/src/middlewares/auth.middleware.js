import { authService } from "../modules/auth/auth.service.js";

export const authenticateToken = (req, res, next) => {
    try {
        let token = req.cookies?.token;

        if (!token) {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith("Bearer ")) {
                token = authHeader.split(" ")[1];
            }
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access token is missing or invalid"
            });
        }

        const decoded = authService.handleVerifyToken(token);
        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Unauthorized: Invalid or expired token"
        });
    }
};
