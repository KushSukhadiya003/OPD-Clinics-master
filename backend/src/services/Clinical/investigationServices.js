const investigationModel = require('../../models/Clinical/investigationModel');
const investigationMasterModel = require('../../models/master/master.Investigation.model');

// ======== Create Investigation =========
exports.createInvestigation = async (patientId, investigationAddedBy, investigationText) => {
    try {
        const existingInvestigation = await investigationMasterModel.findOne({
            investigation: { $regex: new RegExp(`^${investigationText}$`, 'i') }
        });

        if (!existingInvestigation) {
            const newMasterInvestigation = new investigationMasterModel({ investigation: investigationText });
            await newMasterInvestigation.save();
        }

        const newInvestigation = new investigationModel({
            patientId,
            investigationAddedBy,
            investigation: investigationText
        });

        await newInvestigation.save();

        return {
            success: true,
            message: "Investigation created successfully",
            status: 201,
            investigationData: newInvestigation,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create investigation",
            status: 500,
        };
    }
};

// ======== View Investigation by ID =========
exports.getInvestigationById = async (investigationId) => {
    try {
        const investigation = await investigationModel.findById(investigationId);
        if (!investigation) {
            return {
                success: false,
                message: "Investigation not found",
                status: 404,
            };
        }

        const addedByUser = await authModel.findById(investigation.investigationAddedBy);

        return {
            success: true,
            message: "Investigation retrieved successfully",
            status: 200,
            investigationData: investigation,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve investigation",
            status: 500,
        };
    }
};

// ======== Get All Investigations for a Patient =========
exports.getAllInvestigations = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const investigations = await investigationModel.find({ patientId })
            .populate('investigationAddedBy', 'name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await investigationModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Investigations retrieved successfully",
            status: 200,
            investigationsData: investigations,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve investigations",
            status: 500,
        };
    }
};

// ======== Update Investigation by ID =========
exports.updateInvestigation = async (investigationId, investigationText, investigationAddedBy) => {
    try {
        const existingInvestigation = await investigationMasterModel.findOne({
            investigation: { $regex: new RegExp(`^${investigationText}$`, 'i') }
        });

        if (!existingInvestigation) {
            const newMasterInvestigation = new investigationMasterModel({ investigation: investigationText });
            await newMasterInvestigation.save();
        }

        const updatedInvestigation = await investigationModel.findByIdAndUpdate(
            investigationId,
            { $set: { investigation: investigationText, investigationAddedBy } },
            { new: true }
        );

        if (!updatedInvestigation) {
            return {
                success: false,
                message: "Investigation not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Investigation updated successfully",
            status: 200,
            investigationData: updatedInvestigation,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update investigation",
            status: 500,
        };
    }
};

// ======== Delete Investigation by ID =========
exports.deleteInvestigation = async (investigationId) => {
    try {
        const deletedInvestigation = await investigationModel.findByIdAndDelete(investigationId);
        if (!deletedInvestigation) {
            return {
                success: false,
                message: "Investigation not found or delete failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Investigation deleted successfully",
            status: 200,
            investigationData: deletedInvestigation,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete investigation",
            status: 500,
        };
    }
};
