const complaintModel = require('../../models/Clinical/complaintModel');
const complaintMasterModel = require('../../models/master/master.complaint.model');
const authModel = require('../../models/auth/authModel');

// ======== Create Patient Complaint =========
exports.createPatientComplaint = async (patientId, complaintAddedBy, complaint) => {
    
    try {
        const existingComplaint = await complaintMasterModel.findOne({
            complaint: { $regex: new RegExp(`^${complaint}$`, 'i') }
        });

        if (!existingComplaint) {
            const newMasterComplaint = new complaintMasterModel({ complaint });
            await newMasterComplaint.save();
        }

        const newComplaint = new complaintModel({ patientId, complaintAddedBy, complaint });
        await newComplaint.save();

        return {
            success: true,
            message: "Patient complaint created successfully",
            status: 201,
            complaintData: newComplaint,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create patient complaint",
            status: 500,
        };
    }
};

// ======== View Complaint by ID =========
exports.getPatientComplaintById = async (complaintId) => {
    try {
        const complaint = await complaintModel.findById(complaintId);
        if (!complaint) {
            return {
                success: false,
                message: "Patient complaint not found",
                status: 404,
            };
        }
        const addedByUser = await authModel.findById(complaint.diagnosisAddedBy);

        return {
            success: true,
            message: "Patient complaint retrieved successfully",
            status: 200,
            complaintData: complaint,
            addedByUser: addedByUser || null,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve patient complaint",
            status: 500,
        };
    }
};

// ======== Get All Complaints for a Patient =========
exports.getAllPatientComplaints = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const complaints = await complaintModel.find({ patientId }).populate('complaintAddedBy','name')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await complaintModel.countDocuments({ patientId });

        return {
            success: true,
            message: "Patient complaints retrieved successfully",
            status: 200,
            complaintsData: complaints,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve patient complaints",
            status: 500,
        };
    }
};

// ======== Update Complaint by ID =========
exports.updatePatientComplaint = async (complaintId, complaintText, complaintAddedBy) => {
    try {
        const existingComplaint = await complaintMasterModel.findOne({
            complaint: { $regex: new RegExp(`^${complaintText}$`, 'i') }
        });

        if (!existingComplaint) {
            const newMasterComplaint = new complaintMasterModel({ complaint: complaintText });
            await newMasterComplaint.save();
        }

        const updatedComplaint = await complaintModel.findByIdAndUpdate(
            complaintId,
            { $set: { complaint: complaintText, complaintAddedBy } },
            { new: true }
        );

        if (!updatedComplaint) {
            return {
                success: false,
                message: "Patient complaint not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Patient complaint updated successfully",
            status: 200,
            complaintData: updatedComplaint,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update patient complaint",
            status: 500,
        };
    }
};

// ======== Delete Complaint by ID =========
exports.deletePatientComplaint = async (complaintId) => {
    try {
        const deletedComplaint = await complaintModel.findByIdAndDelete(complaintId);
        if (!deletedComplaint) {
            return {
                success: false,
                message: "Patient complaint not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Patient complaint deleted successfully",
            status: 200,
            complaintData: deletedComplaint,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete patient complaint",
            status: 500,
        };
    }
};
