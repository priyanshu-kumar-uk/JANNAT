import mongoose from "mongoose";

const rechargeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true
        },
        userPhone: {
            type: String,
            trim: true,
            default: ""
        },
        userName: {
            type: String,
            trim: true,
            default: ""
        },
        orderId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        amount: {
            type: Number,
            required: true,
            min: 1
        },
        method: {
            type: String,
            enum: ["PhonePe", "Google Pay", "Paytm UPI", "Manual"],
            default: "PhonePe"
        },
        merchantUpiId: {
            type: String,
            trim: true,
            default: ""
        },
        upiId: {
            type: String,
            trim: true,
            default: ""
        },
        utr: {
            type: String,
            trim: true,
            default: ""
        },
        status: {
            type: String,
            enum: ["Awaiting_UTR", "Pending", "Verified", "Rejected", "Expired"],
            default: "Awaiting_UTR",
            index: true
        },
        expiresAt: {
            type: Date,
            required: true
        },
        utrSubmittedAt: {
            type: Date,
            default: null
        },
        verifiedAt: {
            type: Date,
            default: null
        },
        adminNote: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

rechargeSchema.index({ userId: 1, createdAt: -1 });
rechargeSchema.index(
    { utr: 1 },
    {
        unique: true,
        partialFilterExpression: {
            utr: { $gt: "" },
            status: { $in: ["Pending", "Verified"] }
        }
    }
);

export const Recharge = mongoose.model("Recharge", rechargeSchema);
export default Recharge;
