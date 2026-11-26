import mongoose from "mongoose";

const depositHistorySchema = new mongoose.Schema(
    {
        amount: { type: Number, required: true, min: 1 },
        method: { type: String, trim: true, default: "Manual" },
        upiId: { type: String, trim: true, default: "" },
        utr: { type: String, trim: true, default: "" },
        status: {
            type: String,
            enum: ["Pending", "Verified", "Rejected"],
            default: "Verified"
        },
        note: { type: String, trim: true, default: "" },
        createdAt: { type: Date, default: Date.now }
    },
    { _id: true }
);



 
const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        phone: { type: Number, required: true, unique: true },
        password: { type: String, required: true },
        referedBy : {type : mongoose.Schema.Types.ObjectId , ref : 'User' , default : null},
        referCode: { type: String, required: false, trim: true },
        amount : {type : Number , required : false , default : 0 },
        totalDeposits: { type: Number, required: false, default: 0, min: 0 },
        remainingSpendAmount: { type: Number, required: false, default: 0, min: 0 },
        depositHistory: { type: [depositHistorySchema], default: [] },
        payoutDetails: {
            upiId: { type: String, trim: true, default: "" },
            accountHolderName: { type: String, trim: true, default: "" },
            bankName: { type: String, trim: true, default: "" },
            accountNumber: { type: String, trim: true, default: "" },
            ifsc: { type: String, trim: true, default: "" }
        },
        status: { type: String, enum: ["Active", "Blocked"], default: "Active" },
        
    },
    {
        timestamps: true
    }
);

export const User = mongoose.model("User", userSchema);
