import mongoose from "mongoose";

const betSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        betamount: {
            type: Number,
            required: true,
            min: 1
        },
        payout: {
            type: Number,
            default: 0
        },
        result: {
            type: String,
            enum: ["pending", "win", "loss"],
            default: "pending"
        },
        betOn: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },
        periodNo: {
            type: Number,
            ref: "Period",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete bet history documents 48 hours after creation
betSchema.index({ createdAt: 1 }, { expireAfterSeconds: 48 * 60 * 60 });

export const Bet = mongoose.model("Bet", betSchema);
export default Bet;
