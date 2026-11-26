import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        phone: { type: Number, required: true, unique: true },
        password: { type: String, required: true },
        referedBy : {type : mongoose.Schema.Types.ObjectId , ref : 'User' , default : null},
        referCode: { type: String, required: false, trim: true },
        amount : {type : Number , required : false , default : 0 },
        
    },
    {
        timestamps: true
    }
);

export const User = mongoose.model("User", userSchema);
