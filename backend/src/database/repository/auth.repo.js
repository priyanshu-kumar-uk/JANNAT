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
    }
};

export default authRepository;
