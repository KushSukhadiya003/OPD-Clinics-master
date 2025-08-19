const followUpServices = require('../../services/Clinical/followupServices');

// ======== Create Follow-Up =========
exports.createFollowUp = async (req, res) => {
    try {
        const { patientId, followUp } = req.body;
        const followUpAddedBy = req.user;
        const result = await followUpServices.createFollowUp(patientId, followUpAddedBy, followUp);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Follow-Up by ID =========
exports.getFollowUpById = async (req, res) => {
    try {
        const followUpId = req.params.followUpId;
        const result = await followUpServices.getFollowUpById(followUpId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Follow-Ups for a Patient =========
exports.getAllFollowUps = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await followUpServices.getAllFollowUps(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Follow-Up by ID =========
exports.updateFollowUp = async (req, res) => {
    try {
        const { followUp } = req.body;
        const followUpAddedBy = req.user;
        const followUpId = req.params.followUpId;
        const result = await followUpServices.updateFollowUp(followUpId, followUp, followUpAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Follow-Up by ID =========
exports.deleteFollowUp = async (req, res) => {
    try {
        const followUpId = req.params.followUpId;
        const result = await followUpServices.deleteFollowUp(followUpId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
