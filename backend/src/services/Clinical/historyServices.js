const historyModel = require('../../models/Clinical/historyModel');
const historyMasterModel = require('../../models/master/master.history.model');

// ======== Create History =========
exports.createHistory = async (patientId, historyAddedBy, historyText) => {
    try {
        const existingHistory = await historyMasterModel.findOne({
            history: { $regex: new RegExp(`^${historyText}$`, 'i') }
        });

        if (!existingHistory) {
            const newMasterHistory = new historyMasterModel({ history: historyText });
            await newMasterHistory.save();
        }

        const newHistory = new historyModel({ patientId, historyAddedBy, history: historyText });
        await newHistory.save();

        return {
            success: true,
            message: "History created successfully",
            status: 201,
            historyData: newHistory,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create history",
            status: 500,
        };
    }
};

// ======== View History by ID =========
exports.getHistoryById = async (historyId) => {
    try {
        const history = await historyModel.findById(historyId);
        if (!history) {
            return {
                success: false,
                message: "History not found",
                status: 404,
            };
        }

        const addedByUser = await authModel.findById(history.historyAddedBy);

        return {
            success: true,
            message: "History retrieved successfully",
            status: 200,
            historyData: history,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve history",
            status: 500,
        };
    }
};

// ======== Get All Histories for a Patient =========
exports.getAllHistories = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const histories = await historyModel.find({ patientId })
            .populate('historyAddedBy', 'name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await historyModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Histories retrieved successfully",
            status: 200,
            historiesData: histories,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve histories",
            status: 500,
        };
    }
};

// ======== Update History by ID =========
exports.updateHistory = async (historyId, historyText, historyAddedBy) => {
    try {
        const existingHistory = await historyMasterModel.findOne({
            history: { $regex: new RegExp(`^${historyText}$`, 'i') }
        });

        if (!existingHistory) {
            const newMasterHistory = new historyMasterModel({ history: historyText });
            await newMasterHistory.save();
        }

        const updatedHistory = await historyModel.findByIdAndUpdate(
            historyId,
            { $set: { history: historyText, historyAddedBy } },
            { new: true }
        );

        if (!updatedHistory) {
            return {
                success: false,
                message: "History not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "History updated successfully",
            status: 200,
            historyData: updatedHistory,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update history",
            status: 500,
        };
    }
};

// ======== Delete History by ID =========
exports.deleteHistory = async (historyId) => {
    try {
        const deletedHistory = await historyModel.findByIdAndDelete(historyId);
        if (!deletedHistory) {
            return {
                success: false,
                message: "History not found or delete failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "History deleted successfully",
            status: 200,
            historyData: deletedHistory,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete history",
            status: 500,
        };
    }
};
