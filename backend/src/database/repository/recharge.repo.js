import { Recharge } from "../models/recharge.model.js";

export const rechargeRepository = {
    async createRecharge(data) {
        return await Recharge.create(data);
    },

    async findById(id) {
        return await Recharge.findById(id).populate("userId", "name phone amount");
    },

    async findByIdAndUser(id, userId) {
        return await Recharge.findOne({ _id: id, userId });
    },

    async expireStaleAwaitingRecharges(userId = null, now = new Date()) {
        const filter = {
            status: "Awaiting_UTR",
            expiresAt: { $lte: now }
        };
        if (userId) {
            filter.userId = userId;
        }
        return await Recharge.updateMany(filter, { $set: { status: "Expired" } });
    },

    async expireOtherAwaitingByUser(userId) {
        return await Recharge.updateMany(
            { userId, status: "Awaiting_UTR" },
            { $set: { status: "Expired" } }
        );
    },

    async findByUserId(userId, limit = 25) {
        return await Recharge.find({ userId })
            .sort({ createdAt: -1 })
            .limit(limit);
    },

    async findActiveUtrDuplicate(utr, excludeId = null) {
        const filter = {
            utr,
            status: { $in: ["Pending", "Verified"] }
        };
        if (excludeId) {
            filter._id = { $ne: excludeId };
        }
        return await Recharge.findOne(filter);
    },

    async submitUtrForRecharge(id, userId, { utr, upiId, now }) {
        return await Recharge.findOneAndUpdate(
            {
                _id: id,
                userId,
                status: "Awaiting_UTR",
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    utr,
                    ...(upiId !== undefined ? { upiId } : {}),
                    status: "Pending",
                    utrSubmittedAt: now
                }
            },
            { new: true }
        );
    },

    async cancelAwaitingRecharge(id, userId) {
        return await Recharge.findOneAndUpdate(
            { _id: id, userId, status: "Awaiting_UTR" },
            { $set: { status: "Expired" } },
            { new: true }
        );
    },

    async findAllForAdmin() {
        return await Recharge.find()
            .populate("userId", "name phone amount")
            .sort({ createdAt: -1 });
    },

    async updateStatusAtomically(id, allowedStatuses, updateFields) {
        return await Recharge.findOneAndUpdate(
            { _id: id, status: { $in: allowedStatuses } },
            { $set: updateFields },
            { new: true }
        ).populate("userId", "name phone amount");
    },

    async deleteById(id) {
        return await Recharge.findByIdAndDelete(id);
    }
};

export default rechargeRepository;
