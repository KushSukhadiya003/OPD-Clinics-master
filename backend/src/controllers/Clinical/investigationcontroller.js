const investigationServices = require('../../services/Clinical/investigationServices');

// ======== Create Investigation =========
exports.createInvestigation = async (req, res) => {
    try {
        const { patientId, investigation } = req.body;
        const investigationAddedBy = req.user;
        const result = await investigationServices.createInvestigation(patientId, investigationAddedBy, investigation);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== View Investigation by ID =========
exports.getInvestigationById = async (req, res) => {
    try {
        const investigationId = req.params.investigationId;
        const result = await investigationServices.getInvestigationById(investigationId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Get All Investigations for a Patient =========
exports.getAllInvestigations = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await investigationServices.getAllInvestigations(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Update Investigation by ID =========
exports.updateInvestigation = async (req, res) => {
    try {
        const { investigation } = req.body;
        const investigationAddedBy = req.user;
        const investigationId = req.params.investigationId;
        const result = await investigationServices.updateInvestigation(investigationId, investigation, investigationAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Delete Investigation by ID =========
exports.deleteInvestigation = async (req, res) => {
    try {
        const investigationId = req.params.investigationId;
        const result = await investigationServices.deleteInvestigation(investigationId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};
