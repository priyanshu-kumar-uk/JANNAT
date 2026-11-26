import mongoose from "mongoose";

export const generatePeriodId = (now = new Date()) => {
    const futureDate = new Date(now.getTime() + 60 * 1000);
    const year = futureDate.getFullYear();
    const month = String(futureDate.getMonth() + 1).padStart(2, "0");
    const day = String(futureDate.getDate()).padStart(2, "0");
    const currentMinute = String(futureDate.getHours() * 60 + futureDate.getMinutes()).padStart(5, "0");

    return Number(`${year}${month}${day}${currentMinute}`);
};

const resultSchema = new mongoose.Schema({
    number: Number,
    color: String,
    type: { type: String }
}, { _id: false });

const periodSchema = new mongoose.Schema({

    _id: {
        type: Number,
        required: true,
        default: generatePeriodId
    },
    result: {
        type: resultSchema,
        default: null
    }

}, { timestamps: true });

export default mongoose.model("Period", periodSchema);