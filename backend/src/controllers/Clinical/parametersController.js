const parameterServices = require('../../services/Clinical/parametersServices');

// ======== Create Parameter =========
exports.createParameter = async (req, res) => {
    try {
        const {patientId,title,unit} = req.body;
        const parameterAddedBy = req.user;
        const result = await parameterServices.createParameter(patientId,parameterAddedBy,title,unit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Parameter =========

exports.getParameterById = async (req, res) => {
    try {
        const parameterId = req.params.parameterId;
        const result = await parameterServices.getParameterById(parameterId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Parameters =========
exports.getAllParameters = async (req, res) => {
    try {
        const patientId = req.params.patientId
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await parameterServices.getAllParameters(patientId,page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};



// ======== Update Parameter =========
exports.updateParameter = async (req, res) => {
    try {
        const {title,unit} = req.body;
        const parameterId = req.params.parameterId;
        const parameterAddedBy = req.user;

        const result = await parameterServices.updateParameter(parameterId, title,unit,parameterAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Parameter =========
exports.deleteParameter = async (req, res) => {
    try {
        const parameterId = req.params.parameterId;
        const result = await parameterServices.deleteParameter(parameterId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
