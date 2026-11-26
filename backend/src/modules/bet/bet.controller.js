import { betService } from "./bet.service.js";

export const placeBet = async (req, res) => {
    try {
        const result = await betService.handlePlaceBet({
            userId: req.user.id,
            ...req.body
        });

        return res.status(201).json({
            success: true,
            message: "Bet placed successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to place bet"
        });
    }
};

export const getBetHistory = async (req, res) => {
    try {
        // History is automatically expired after 48 hours via TTL index and query filter
        const history = await betService.handleGetBetHistory(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Bet history retrieved successfully",
            data: history
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to fetch bet history"
        });
    }
};
