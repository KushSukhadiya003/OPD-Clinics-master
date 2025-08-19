const doctorRemarkModel = require('../../models/Clinical/doctorRemarkModel');
const authModel = require('../../models/auth/authModel');

// ======== Create Doctor Remark =========
exports.createDoctorRemark = async (patientId, remarkAddedBy, remark) => {
    try {
        const newRemark = new doctorRemarkModel({ patientId, remarkAddedBy, remark });
        await newRemark.save();
        return {
            success: true,
            message: "Doctor remark created successfully",
            status: 201,
            remarkData: newRemark,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create doctor remark",
            status: 500,
        };
    }
};

// ======== View Doctor Remark by ID =========
exports.getDoctorRemarkById = async (remarkId) => {
    try {
        const remark = await doctorRemarkModel.findById(remarkId);
        if (!remark) {
            return {
                success: false,
                message: "Doctor remark not found",
                status: 404,
            };
        }
        const authData = await authModel.findById(remark.remarkAddedBy);

        return {
            success: true,
            message: "Doctor remark retrieved successfully",
            status: 200,
            remarkData: remark,
            authData: authData
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve doctor remark",
            status: 500,
        };
    }
};

// ======== Get All Doctor Remarks for a Patient =========
exports.getAllDoctorRemarks = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const remarks = await doctorRemarkModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({createdAt:-1});

        const totalCount = await doctorRemarkModel.countDocuments({ patientId });

        if (!remarks || remarks.length === 0) {
            return {
                success: false,
                message: "No doctor remarks found",
                status: 404,
            };
        }

        const updatedRemarks = await Promise.all(remarks.map(async (remark) => {
            if (remark.remarkAddedBy) {
                const addedByUser = await authModel.findById(remark.remarkAddedBy);
                return {
                    ...remark._doc,
                    authdata: addedByUser || null,
                };
            } else {
                return {
                    ...remark._doc,
                    authdata: null,
                };
            }
        }));

        return {
            success: true,
            message: "Doctor remarks retrieved successfully",
            status: 200,
            remarksData: updatedRemarks,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve doctor remarks",
            status: 500,
        };
    }
};

// ======== Update Doctor Remark by ID =========
exports.updateDoctorRemark = async (remarkId, remark, remarkAddedBy) => {
    try {
        const updatedRemark = await doctorRemarkModel.findByIdAndUpdate(remarkId, { $set: { remark, remarkAddedBy } }, { new: true });
        if (!updatedRemark) {
            return {
                success: false,
                message: "Doctor remark not found or update failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Doctor remark updated successfully",
            status: 200,
            remarkData: updatedRemark,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update doctor remark",
            status: 500,
        };
    }
};

// ======== Delete Doctor Remark by ID =========
exports.deleteDoctorRemark = async (remarkId) => {
    try {
        const deletedRemark = await doctorRemarkModel.findByIdAndDelete(remarkId);
        if (!deletedRemark) {
            return {
                success: false,
                message: "Doctor remark not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Doctor remark deleted successfully",
            status: 200,
            remarkData: deletedRemark,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete doctor remark",
            status: 500,
        };
    }
};
