const feedbackServices = require('../../services/Clinical/feedbackServices');

//=========== Add feedback ======================

exports.addFeedback = async (req, res) => {

    try {
        const { patientId, feedback } = req.body;
        const feedbackeAddedBy = req.user;
        
        const result = await feedbackServices.addFeedback(patientId,feedback,feedbackeAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//========= View feedback ===============

exports.viewFeedback = async (req, res) => {
    try {
        const feedbackId = req.params.feedbackId;
        const result = await feedbackServices.viewFeedback(feedbackId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//======== Delete feedback =============

exports.deleteFeedback = async (req, res) => {
    try {
        const feedbackId = req.params.feedbackId;
        
        const result = await feedbackServices.deleteFeedback(feedbackId);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ======== Update feedback =============

exports.updateFeedback = async (req, res) => {
    try {
        const feedbackId = req.params.feedbackId;
        const feedbackeAddedBy = req.user;

        const { feedback } = req.body;
        const result = await feedbackServices.updateFeedback(feedbackId, feedback, feedbackeAddedBy);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//========= View All feedback ===============
exports.viewAllFeedback = async (req, res) => {
    try {
        const patientId = req.params.patientId;

        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
    
        const result = await feedbackServices.viewAllFeedback(patientId,page, limit);
    
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}