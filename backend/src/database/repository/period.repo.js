import Period from "../models/period.model.js";

export const periodRepo = {

    async createPeriod(data) {
        return await Period.create(data)
    },

    async updatePeriod(periodId, payload) {
        return await Period.findByIdAndUpdate(periodId, payload, { new: true })
    },

    async getPeriod(limit = 100) {
        return await Period.find({ result: { $ne: null } })
            .sort({ _id: -1 })
            .limit(limit);
    },

    async getPeriodById(periodId) {
        return await Period.findById(periodId);
    },

    async findUndeclaredExpiredPeriods(currentPeriodId) {
        return await Period.find({
            _id: { $lt: currentPeriodId },
            result: null
        }).sort({ _id: 1 });
    },

    async declarePeriodResultIfPending(periodId, result) {
        return await Period.findOneAndUpdate(
            { _id: periodId, result: null },
            { $set: { result } },
            { new: true }
        );
    },

    async ensurePeriod(periodId) {
        const existingPeriod = await Period.findById(periodId);
        if (existingPeriod) {
            return existingPeriod;
        }

        try {
            return await Period.create({ _id: periodId });
        } catch (error) {
            // Concurrent requests for the same period window can race on _id creation
            if (error?.code === 11000) {
                return await Period.findById(periodId);
            }
            throw error;
        }
    }

};

export default periodRepo;
