const doctorExaminationServices = require('../../services/Clinical/doctorExaminationServices');

// ======== Create Doctor Examination =========
exports.createDoctorExamination = async (req, res) => {
    try {
        const { patientId, doctorExamination } = req.body;
        const doctorExaminationAddedBy = req.user;
        const result = await doctorExaminationServices.createDoctorExamination(patientId, doctorExaminationAddedBy, doctorExamination);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Doctor Examination by ID =========
exports.getDoctorExaminationById = async (req, res) => {
    try {
        const examinationId = req.params.examinationId;
        const result = await doctorExaminationServices.getDoctorExaminationById(examinationId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Examinations for a Patient =========
exports.getAllDoctorExaminations = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await doctorExaminationServices.getAllDoctorExaminations(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Doctor Examination by ID =========
exports.updateDoctorExamination = async (req, res) => {
    try {
        const { doctorExamination } = req.body;
        const doctorExaminationAddedBy = req.user;
        const examinationId = req.params.examinationId;
        const result = await doctorExaminationServices.updateDoctorExamination(examinationId, doctorExamination, doctorExaminationAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Doctor Examination by ID =========
exports.deleteDoctorExamination = async (req, res) => {
    try {
        const examinationId = req.params.examinationId;
        const result = await doctorExaminationServices.deleteDoctorExamination(examinationId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
