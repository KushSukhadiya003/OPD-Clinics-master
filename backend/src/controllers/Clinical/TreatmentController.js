const treatmentServices = require('../../services/Clinical/TreatmentServices');

//=========== Add treatment ======================

exports.addTreatment = async (req, res) => {

    try {
        const { patientId, treatmentName } = req.body;
        const treatmentAddedBy = req.user;
        const result = await treatmentServices.addTreatment(patientId,treatmentAddedBy,treatmentName );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//========= View treatment ===============

exports.viewTreatment = async (req, res) => {
    try {
        const treatmentId = req.params.treatmentId;
        const result = await treatmentServices.viewTreatment(treatmentId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//========= View All treatment ===============
exports.viewAllTreatment = async (req, res) => {
    try {
        const patientId = req.params.patientId;

        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
    
        const result = await treatmentServices.viewAllTreatment(patientId,page, limit);
    
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//======== Delete treatment =============

exports.deleteTreatment = async (req, res) => {
    try {
        const treatmentId = req.params.treatmentId;
        const result = await treatmentServices.deleteTreatment(treatmentId);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//======== Update treatment =============

exports.updateTreatment = async (req, res) => {
    try {
        const treatmentId = req.params.treatmentId;
        const treatmentAddedBy = req.user;
        const { treatmentName } = req.body;
        const result = await treatmentServices.updateTreatment(treatmentId, treatmentName,treatmentAddedBy);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};