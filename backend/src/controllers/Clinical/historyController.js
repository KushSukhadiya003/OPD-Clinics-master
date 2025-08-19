const historyServices = require('../../services/Clinical/historyServices');

// ======== Create History =========
exports.createHistory = async (req, res) => {
    try {
        const { patientId, history } = req.body;
        const historyAddedBy = req.user;
        const result = await historyServices.createHistory(patientId, historyAddedBy, history);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View History by ID =========
exports.getHistoryById = async (req, res) => {
    try {
        const historyId = req.params.historyId;
        const result = await historyServices.getHistoryById(historyId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Histories for a Patient =========
exports.getAllHistories = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await historyServices.getAllHistories(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update History by ID =========
exports.updateHistory = async (req, res) => {
    try {
        const { history } = req.body;
        const historyAddedBy = req.user;
        const historyId = req.params.historyId;
        const result = await historyServices.updateHistory(historyId, history, historyAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete History by ID =========
exports.deleteHistory = async (req, res) => {
    try {
        const historyId = req.params.historyId;
        const result = await historyServices.deleteHistory(historyId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
