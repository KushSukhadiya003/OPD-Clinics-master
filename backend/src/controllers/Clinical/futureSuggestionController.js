const futureSuggestionServices = require('../../services/Clinical/futureSuggestionServices');

// ======== Create Future Suggestion =========
exports.createFutureSuggestion = async (req, res) => {
    try {
        const { patientId, suggestion } = req.body;
        const suggestionAddedBy = req.user;
        const result = await futureSuggestionServices.createFutureSuggestion(patientId, suggestionAddedBy, suggestion);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Future Suggestion =========
exports.getFutureSuggestionById = async (req, res) => {
    try {
        const suggestionId = req.params.suggestionId;

        const result = await futureSuggestionServices.getFutureSuggestionById(suggestionId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Future Suggestions =========
exports.getAllFutureSuggestions = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await futureSuggestionServices.getAllFutureSuggestions(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Future Suggestion =========
exports.updateFutureSuggestion = async (req, res) => {
    try {
        const { suggestion } = req.body;
        const suggestionId = req.params.suggestionId;
        const suggestionAddedBy = req.user;
        const result = await futureSuggestionServices.updateFutureSuggestion(suggestionId, suggestion,suggestionAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Future Suggestion =========
exports.deleteFutureSuggestion = async (req, res) => {
    try {
        const suggestionId = req.params.suggestionId;
        const result = await futureSuggestionServices.deleteFutureSuggestion(suggestionId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
