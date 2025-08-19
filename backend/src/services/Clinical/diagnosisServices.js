const patientDiagnosisModel = require('../../models/Clinical/diagnosisModel');
const diagnosisModel = require('../../models/master/master.diagnosis.model');
const authModel = require('../../models/auth/authModel');

// ======== Create Patient Diagnosis =========
exports.createPatientDiagnosis = async (patientId, diagnosisAddedBy, diagnosisName) => {
    try {
        const existingDiagnosis = await diagnosisModel.findOne({
            diagnosis: { $regex: new RegExp(`^${diagnosisName}$`, 'i') }
        });
        if (!existingDiagnosis) {
            const newDiagnosis = new diagnosisModel({ diagnosis: diagnosisName });
            await newDiagnosis.save();
        }
        const newDiagnosis = new patientDiagnosisModel({ patientId, diagnosisAddedBy, diagnosisName });
        await newDiagnosis.save();
        return {
            success: true,
            message: "Patient diagnosis created successfully",
            status: 201,
            diagnosisData: newDiagnosis,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create patient diagnosis",
            status: 500,
        };
    }
};

// ======== View Patient Diagnosis by ID =========
exports.getPatientDiagnosisById = async (diagnosisId) => {
    try {
        const diagnosis = await patientDiagnosisModel.findById(diagnosisId);
        if (!diagnosis) {
            return {
                success: false,
                message: "Patient diagnosis not found",
                status: 404,
            };
        }
        const addedByUser = await authModel.findById(diagnosis.diagnosisAddedBy);

        return {
            success: true,
            message: "Patient diagnosis retrieved successfully",
            status: 200,
            diagnosisData: diagnosis,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve patient diagnosis",
            status: 500,
        };
    }
};

// ======== Get All Patient Diagnoses for a Patient =========
exports.getAllPatientDiagnoses = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const diagnoses = await patientDiagnosisModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await patientDiagnosisModel.countDocuments({ patientId });

        if (!diagnoses || diagnoses.length === 0) {
            return {
                success: false,
                message: "No patient diagnoses found",
                status: 404,
            };
        }

        const updatedDiagnoses = await Promise.all(diagnoses.map(async (diagnosis) => {
            if (diagnosis.diagnosisAddedBy) {
                const addedByUser = await authModel.findById(diagnosis.diagnosisAddedBy);
                return {
                    ...diagnosis._doc,
                    addedByUser: addedByUser || null,
                };
            } else {
                return {
                    ...diagnosis._doc,
                    addedByUser: null,
                };
            }
        }));

        return {
            success: true,
            message: "Patient diagnoses retrieved successfully",
            status: 200,
            diagnosesData: updatedDiagnoses,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve patient diagnoses",
            status: 500,
        };
    }
};

// ======== Update Patient Diagnosis by ID =========
exports.updatePatientDiagnosis = async (diagnosisId, diagnosisName, diagnosisAddedBy) => {
    try {
        const existingDiagnosis = await diagnosisModel.findOne({
            diagnosis: { $regex: new RegExp(`^${diagnosisName}$`, 'i') }
        });
        if (!existingDiagnosis) {
            if (!existingDiagnosis) {
                const newDiagnosis = new diagnosisModel({ diagnosis: diagnosisName });
                await newDiagnosis.save();
            }
        }
        const updatedDiagnosis = await patientDiagnosisModel.findByIdAndUpdate(diagnosisId, { $set: { diagnosisName, diagnosisAddedBy } }, { new: true });
        if (!updatedDiagnosis) {
            return {
                success: false,
                message: "Patient diagnosis not found or update failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Patient diagnosis updated successfully",
            status: 200,
            diagnosisData: updatedDiagnosis,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update patient diagnosis",
            status: 500,
        };
    }
};

// ======== Delete Patient Diagnosis by ID =========
exports.deletePatientDiagnosis = async (diagnosisId) => {
    try {
        const deletedDiagnosis = await patientDiagnosisModel.findByIdAndDelete(diagnosisId);
        if (!deletedDiagnosis) {
            return {
                success: false,
                message: "Patient diagnosis not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Patient diagnosis deleted successfully",
            status: 200,
            diagnosisData: deletedDiagnosis,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete patient diagnosis",
            status: 500,
        };
    }
};
