const adviceModel = require('../../models/Clinical/adviceModel');
const adviceMasterModel = require('../../models/master/master.Advice.model');

exports.createAdvice = async (patientId, adviceAddedBy, advice) => {
    try {
        const existingAdvice = await adviceMasterModel.findOne({
            advice : { $regex: new RegExp(`^${advice}$`, 'i') }
        });

        if (!existingAdvice) {
            const newMasterAdvice = new adviceMasterModel({ advice: advice });
            await newMasterAdvice.save();
        }

        const newAdvice = new adviceModel({
            patientId,
            adviceAddedBy,
            advice : advice
        });

        await newAdvice.save();

        return {
            success: true,
            message: "Advice created successfully",
            status: 201,
            adviceData: newAdvice,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create advice",
            status: 500,
        };
    }
};

// ======== View Advice by ID =========
exports.getAdviceById = async (adviceId) => {
    try {
        const advice = await adviceModel.findById(adviceId);
        if (!advice) {
            return {
                success: false,
                message: "Advice not found",
                status: 404,
            };
        }

        const addedByUser = await authModel.findById(advice.adviceAddedBy);

        return {
            success: true,
            message: "Advice retrieved successfully",
            status: 200,
            adviceData: advice,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve advice",
            status: 500,
        };
    }
};

// ======== Get All Advice for a Patient =========
exports.getAllAdvice = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const advice = await adviceModel.find({ patientId })
            .populate('adviceAddedBy', 'name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await adviceModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Advice retrieved successfully",
            status: 200,
            adviceData: advice,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve advice",
            status: 500,
        };
    }
};

// ======== Update Advice by ID =========
exports.updateAdvice = async (adviceId, adviceText, adviceAddedBy) => {
    try {
        const existingAdvice = await adviceMasterModel.findOne({
            advice: { $regex: new RegExp(`^${adviceText}$`, 'i') }
        });

        if (!existingAdvice) {
            const newMasterAdvice = new adviceMasterModel({ advice: adviceText });
            await newMasterAdvice.save();
        }

        const updatedAdvice = await adviceModel.findByIdAndUpdate(
            adviceId,
            { $set: { advice: adviceText, adviceAddedBy } },
            { new: true }
        );

        if (!updatedAdvice) {
            return {
                success: false,
                message: "Advice not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Advice updated successfully",
            status: 200,
            adviceData: updatedAdvice,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update advice",
            status: 500,
        };
    }
};

// ======== Delete Advice by ID =========
exports.deleteAdvice = async (adviceId) => {
    try {
        const deletedAdvice = await adviceModel.findByIdAndDelete(adviceId);
        if (!deletedAdvice) {
            return {
                success: false,
                message: "Advice not found or delete failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Advice deleted successfully",
            status: 200,
            adviceData: deletedAdvice,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete advice",
            status: 500,
        };
    }
};
