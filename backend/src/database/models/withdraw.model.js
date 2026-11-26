import mongoose from "mongoose";

const withdrawSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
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
            enum: ["UPI", "Bank Transfer"],
            required: true
        },
        upiId: {
            type: String,
            trim: true,
            default: ""
        },
        accountHolderName: {
            type: String,
            trim: true,
            default: ""
        },
        bankName: {
            type: String,
            trim: true,
            default: ""
        },
        accountNumber: {
            type: String,
            trim: true,
            default: ""
        },
        ifsc: {
            type: String,
            trim: true,
            default: ""
        },
        destination: {
            type: String,
            trim: true,
            required: true
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending",
            index: true
        },
        adminNote: {
            type: String,
            trim: true,
            default: ""
        },
        processedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

withdrawSchema.index({ userId: 1, createdAt: -1 });

export const Withdraw = mongoose.model("Withdraw", withdrawSchema);
export default Withdraw;
