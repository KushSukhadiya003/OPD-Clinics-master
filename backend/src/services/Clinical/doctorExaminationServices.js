const doctorExaminationModel = require('../../models/Clinical/doctorExaminationModel');
const doctorExaminationMasterModel = require('../../models/master/master.doctorexamination.model');
const authModel = require('../../models/auth/authModel');

// ======== Create Doctor Examination =========
exports.createDoctorExamination = async (patientId, doctorExaminationAddedBy, doctorExamination) => {
    try {
        const existingExamination = await doctorExaminationMasterModel.findOne({
            doctorExamination: { $regex: new RegExp(`^${doctorExamination}$`, 'i') }
        });

        if (!existingExamination) {
            const newMasterExamination = new doctorExaminationMasterModel({ doctorExamination });
            await newMasterExamination.save();
        }

        const newExamination = new doctorExaminationModel({ patientId, doctorExaminationAddedBy, doctorExamination });
        await newExamination.save();

        return {
            success: true,
            message: "Doctor examination created successfully",
            status: 201,
            examinationData: newExamination,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create doctor examination",
            status: 500,
        };
    }
};

// ======== View Doctor Examination by ID =========
exports.getDoctorExaminationById = async (examinationId) => {
    try {
        const examination = await doctorExaminationModel.findById(examinationId);
        if (!examination) {
            return {
                success: false,
                message: "Doctor examination not found",
                status: 404,
            };
        }
        const addedByUser = await authModel.findById(examination.doctorExaminationAddedBy);

        return {
            success: true,
            message: "Doctor examination retrieved successfully",
            status: 200,
            examinationData: examination,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve doctor examination",
            status: 500,
        };
    }
};

// ======== Get All Examinations for a Patient =========
exports.getAllDoctorExaminations = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const examinations = await doctorExaminationModel.find({ patientId }).populate('doctorExaminationAddedBy','name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await doctorExaminationModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Doctor examinations retrieved successfully",
            status: 200,
            examinationsData: examinations,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve doctor examinations",
            status: 500,
        };
    }
};

// ======== Update Doctor Examination by ID =========
exports.updateDoctorExamination = async (examinationId, doctorExaminationText, doctorExaminationAddedBy) => {
    try {
        const existingExamination = await doctorExaminationMasterModel.findOne({
            doctorExamination: { $regex: new RegExp(`^${doctorExaminationText}$`, 'i') }
        });

        if (!existingExamination) {
            const newMasterExamination = new doctorExaminationMasterModel({ doctorExamination: doctorExaminationText });
            await newMasterExamination.save();
        }

        const updatedExamination = await doctorExaminationModel.findByIdAndUpdate(
            examinationId,
            { $set: { doctorExamination: doctorExaminationText, doctorExaminationAddedBy } },
            { new: true }
        );

        if (!updatedExamination) {
            return {
                success: false,
                message: "Doctor examination not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Doctor examination updated successfully",
            status: 200,
            examinationData: updatedExamination,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update doctor examination",
            status: 500,
        };
    }
};

// ======== Delete Doctor Examination by ID =========
exports.deleteDoctorExamination = async (examinationId) => {
    try {
        const deletedExamination = await doctorExaminationModel.findByIdAndDelete(examinationId);
        if (!deletedExamination) {
            return {
                success: false,
                message: "Doctor examination not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Doctor examination deleted successfully",
            status: 200,
            examinationData: deletedExamination,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete doctor examination",
            status: 500,
        };
    }
};