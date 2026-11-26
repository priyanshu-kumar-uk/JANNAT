import mongoose from "mongoose";
import { ENV } from "./env.config.js";

export const connectToDB = async () => {
    try {
        await mongoose.connect(ENV.MONGO_URI);
        console.log("DB Connected Successfully.");
    } catch (error) {
        console.error("DB Connection Failed:", error.message);
    }
};
