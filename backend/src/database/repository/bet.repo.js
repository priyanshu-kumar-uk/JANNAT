import Bet from "../models/bet.model.js";

export const betRepo = {
    async createBet(data) {
        return await Bet.create(data);
    },

    async getBets(userId, since) {
        const query = { user: userId };
        if (since) {
            query.createdAt = { $gte: since };
        }
        return await Bet.find(query).sort({ createdAt: -1 });
    },

    async getBetsByPeriod(periodNo) {
        return await Bet.find({ periodNo });
    },

    async findPendingPeriodIdsBefore(periodNo) {
        return await Bet.distinct("periodNo", {
            result: "pending",
            periodNo: { $lt: periodNo }
        });
    },

    async settlePendingBet(betId, result, payout) {
        return await Bet.findOneAndUpdate(
            { _id: betId, result: "pending" },
            { $set: { result, payout } },
            { new: true }
        );
    }
};

export default betRepo;
