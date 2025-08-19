const patientComplaintServices = require('../../services/Clinical/complaintServices');

// ======== Create Patient Complaint =========
exports.createPatientComplaint = async (req, res) => {
    try {
        const { patientId, complaint } = req.body;
        const complaintAddedBy = req.user;
        
        const result = await patientComplaintServices.createPatientComplaint(patientId, complaintAddedBy, complaint);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get Patient Complaint by ID =========
exports.getPatientComplaintById = async (req, res) => {
    try {
        const complaintId = req.params.complaintId;
        const result = await patientComplaintServices.getPatientComplaintById(complaintId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Complaints for a Patient =========
exports.getAllPatientComplaints = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await patientComplaintServices.getAllPatientComplaints(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Patient Complaint by ID =========
exports.updatePatientComplaint = async (req, res) => {
    try {
        const { complaint } = req.body;
        const complaintAddedBy = req.user;
        const complaintId = req.params.complaintId;
        const result = await patientComplaintServices.updatePatientComplaint(complaintId, complaint, complaintAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Patient Complaint by ID =========
exports.deletePatientComplaint = async (req, res) => {
    try {
        const complaintId = req.params.complaintId;
        const result = await patientComplaintServices.deletePatientComplaint(complaintId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
