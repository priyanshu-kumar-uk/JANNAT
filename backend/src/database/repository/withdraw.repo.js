import { Withdraw } from "../models/withdraw.model.js";

export const withdrawRepository = {
    async createWithdraw(data) {
        return await Withdraw.create(data);
    },

    async findById(id) {
        return await Withdraw.findById(id).populate("userId", "name phone amount");
    },

    async findByIdAndUser(id, userId) {
        return await Withdraw.findOne({ _id: id, userId });
    },

    async findByUserId(userId, limit = 25) {
        return await Withdraw.find({ userId })
            .sort({ createdAt: -1 })
            .limit(limit);
    },

    async findAllForAdmin() {
        return await Withdraw.find()
            .populate("userId", "name phone amount")
            .sort({ createdAt: -1 });
    },

    async updateStatusAtomically(id, allowedStatuses, updateFields) {
        return await Withdraw.findOneAndUpdate(
            { _id: id, status: { $in: allowedStatuses } },
            { $set: updateFields },
            { new: true }
        ).populate("userId", "name phone amount");
    },

    async deleteById(id) {
        return await Withdraw.findByIdAndDelete(id);
    }
};

export default withdrawRepository;
