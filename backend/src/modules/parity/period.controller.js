import {
    handleCreatePeriod,
    handleGetCurrentPeriod,
    handleGetPeriod
} from "./period.service.js";


export const createPeriod = async (req, res) => {
    try {

        let response = await handleCreatePeriod();
        res.status(201).send(response);

    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to create a new period"
        });
    }
};



export const getPeriod = async (req, res) => {
    try {
        let response = await handleGetPeriod();
        return res.status(200).send(response);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to get period"
        });
    }
};


export const getCurrentPeriod = async (req, res) => {
    try {
        const periodData = await handleGetCurrentPeriod();
        return res.status(200).json({
            success: true,
            message: "Current period retrieved successfully",
            data: periodData
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: error.message || "Failed to get current period"
        });
    }
};