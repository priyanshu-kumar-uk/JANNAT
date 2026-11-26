import { User } from "../models/user.model.js";

export const authRepository = {
    async createUser(userData) {
        return await User.create(userData);
    },

    async findUserByPhone(phone) {
        return await User.findOne({ phone });
    },

    async findUserById(id) {
        return await User.findById(id).select("-password");
    },

    async findUserByIdWithPassword(id) {
        return await User.findById(id);
    },

    async findUserByReferCode(referCode) {
        return await User.findOne({ referCode });
    },

    async updateUserById(id, updateData) {
        return await User.findByIdAndUpdate(id, updateData, { new: true }).select("-password");
    },

    async deductUserBalance(id, amount) {
        return await User.findOneAndUpdate(
            { _id: id, amount: { $gte: amount } },
            { $inc: { amount: -amount } },
            { new: true }
        ).select("-password");
    },

    async creditUserBalance(id, amount) {
        return await User.findByIdAndUpdate(
            id,
            { $inc: { amount } },
            { new: true }
        ).select("-password");
    }
};

export default authRepository;
