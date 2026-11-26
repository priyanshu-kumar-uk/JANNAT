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
    },

    async recordUserDeposit(id, depositEntry) {
        const amount = Number(depositEntry.amount);
        const isVerified = (depositEntry.status || "Verified") === "Verified";
        const update = {
            $push: { depositHistory: depositEntry }
        };
        if (isVerified) {
            update.$inc = {
                amount,
                totalDeposits: amount,
                remainingSpendAmount: amount
            };
        }
        return await User.findByIdAndUpdate(id, update, { new: true })
            .select("-password")
            .populate("referedBy", "referCode name");
    },

    async reduceRemainingSpend(id, spendAmount) {
        const spend = Math.max(0, Number(spendAmount) || 0);
        if (spend <= 0) {
            return await User.findById(id).select("-password");
        }

        const updated = await User.findOneAndUpdate(
            { _id: id, remainingSpendAmount: { $gte: spend } },
            { $inc: { remainingSpendAmount: -spend } },
            { new: true }
        ).select("-password");

        if (updated) {
            return updated;
        }

        await User.updateOne(
            { _id: id, remainingSpendAmount: { $gt: 0, $lt: spend } },
            { $set: { remainingSpendAmount: 0 } }
        );

        return await User.findById(id).select("-password");
    },

    async findAllUsers() {
        return await User.find()
            .select("-password")
            .populate("referedBy", "referCode name")
            .sort({ createdAt: -1 });
    },

    async findUserByIdForAdmin(id) {
        return await User.findById(id)
            .select("-password")
            .populate("referedBy", "referCode name");
    },

    async updateUserStatusById(id, status) {
        return await User.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        )
            .select("-password")
            .populate("referedBy", "referCode name");
    },

    async updateUserPayoutDetails(id, payoutFields) {
        const setPayload = {};
        for (const [key, value] of Object.entries(payoutFields)) {
            if (value !== undefined) {
                setPayload[`payoutDetails.${key}`] = value;
            }
        }
        return await User.findByIdAndUpdate(
            id,
            { $set: setPayload },
            { new: true }
        ).select("-password");
    }
};

export default authRepository;
