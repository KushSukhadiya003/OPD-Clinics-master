const patientDiagnosisServices = require('../../services/Clinical/diagnosisServices');

// ======== Create Patient Diagnosis =========
exports.createPatientDiagnosis = async (req, res) => {
    try {
        const { patientId, diagnosisName } = req.body;
        const diagnosisAddedBy = req.user;
        const result = await patientDiagnosisServices.createPatientDiagnosis(patientId, diagnosisAddedBy, diagnosisName);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Patient Diagnosis by ID =========
exports.getPatientDiagnosisById = async (req, res) => {
    try {
        const diagnosisId = req.params.diagnosisId;
        const result = await patientDiagnosisServices.getPatientDiagnosisById(diagnosisId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Patient Diagnoses for a Patient =========
exports.getAllPatientDiagnoses = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await patientDiagnosisServices.getAllPatientDiagnoses(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Patient Diagnosis by ID =========
exports.updatePatientDiagnosis = async (req, res) => {
    try {
        const { diagnosisName } = req.body;
        const diagnosisAddedBy = req.user;
        const diagnosisId = req.params.diagnosisId;
        const result = await patientDiagnosisServices.updatePatientDiagnosis(diagnosisId, diagnosisName,diagnosisAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Patient Diagnosis by ID =========
exports.deletePatientDiagnosis = async (req, res) => {
    try {
        const diagnosisId = req.params.diagnosisId;
        const result = await patientDiagnosisServices.deletePatientDiagnosis(diagnosisId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
