const adviceServices = require('../../services/Clinical/adviceServices');

exports.createAdvice = async (req, res) => {
    try {
        const { patientId, advice } = req.body;
        const adviceAddedBy = req.user;
        
        const result = await adviceServices.createAdvice(patientId, adviceAddedBy, advice );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== View Advice by ID =========
exports.getAdviceById = async (req, res) => {
    try {
        const adviceId = req.params.adviceId;
        const result = await adviceServices.getAdviceById(adviceId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Get All Advice for a Patient =========
exports.getAllAdvice = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await adviceServices.getAllAdvice(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Update Advice by ID =========
exports.updateAdvice = async (req, res) => {
    try {
        const { advice } = req.body;
        const adviceAddedBy = req.user;
        const adviceId = req.params.adviceId;
        const result = await adviceServices.updateAdvice(adviceId, advice, adviceAddedBy );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ======== Delete Advice by ID =========
exports.deleteAdvice = async (req, res) => {
    try {
        const adviceId = req.params.adviceId;
        const result = await adviceServices.deleteAdvice(adviceId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};
