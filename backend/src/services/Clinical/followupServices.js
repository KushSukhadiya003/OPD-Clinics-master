const followUpModel = require('../../models/Clinical/followUpModel');
const followUpMasterModel = require('../../models/master/msater.followup.model');

// ======== Create Follow-Up =========
exports.createFollowUp = async (patientId, followUpAddedBy, folloUpText) => {
    try {
        const existingFollowUp = await followUpMasterModel.findOne({
            followup: { $regex: new RegExp(`^${folloUpText}$`, 'i') }
        });

        if (!existingFollowUp) {
            const newMasterFollowUp = new followUpMasterModel({ followup: folloUpText });
            await newMasterFollowUp.save();
        }

        const newFollowUp = new followUpModel({ patientId, followUpAddedBy, followUp: folloUpText });
        await newFollowUp.save();

        return {
            success: true,
            message: "Follow-up created successfully",
            status: 201,
            followUpData: newFollowUp,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create follow-up",
            status: 500,
        };
    }
};

// ======== View Follow-Up by ID =========
exports.getFollowUpById = async (followUpId) => {
    try {
        const followUp = await followUpModel.findById(followUpId);
        if (!followUp) {
            return {
                success: false,
                message: "Follow-up not found",
                status: 404,
            };
        }

        const addedByUser = await authModel.findById(followUp.folloUpAddedBy);

        return {
            success: true,
            message: "Follow-up retrieved successfully",
            status: 200,
            followUpData: followUp,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve follow-up",
            status: 500,
        };
    }
};

// ======== Get All Follow-Ups for a Patient =========
exports.getAllFollowUps = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const followUps = await followUpModel.find({ patientId })
            .populate('followUpAddedBy', 'name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await followUpModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Follow-ups retrieved successfully",
            status: 200,
            followUpsData: followUps,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve follow-ups",
            status: 500,
        };
    }
};

// ======== Update Follow-Up by ID =========
exports.updateFollowUp = async (followUpId, folloUpText, followUpAddedBy) => {
    try {
        const existingFollowUp = await followUpMasterModel.findOne({
            followup: { $regex: new RegExp(`^${folloUpText}$`, 'i') }
        });

        if (!existingFollowUp) {
            const newMasterFollowUp = new followUpMasterModel({ followup: folloUpText });
            await newMasterFollowUp.save();
        }

        const updatedFollowUp = await followUpModel.findByIdAndUpdate(
            followUpId,
            { $set: { followUp: folloUpText, followUpAddedBy } },
            { new: true }
        );

        if (!updatedFollowUp) {
            return {
                success: false,
                message: "Follow-up not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Follow-up updated successfully",
            status: 200,
            followUpData: updatedFollowUp,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update follow-up",
            status: 500,
        };
    }
};

// ======== Delete Follow-Up by ID =========
exports.deleteFollowUp = async (followUpId) => {
    try {
        const deletedFollowUp = await followUpModel.findByIdAndDelete(followUpId);
        if (!deletedFollowUp) {
            return {
                success: false,
                message: "Follow-up not found or delete failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Follow-up deleted successfully",
            status: 200,
            followUpData: deletedFollowUp,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete follow-up",
            status: 500,
        };
    }
};
