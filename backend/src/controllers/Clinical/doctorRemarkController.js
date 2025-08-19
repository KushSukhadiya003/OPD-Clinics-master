const doctorRemarkServices = require('../../services/Clinical/doctorRemarkServices');

// ======== Create Doctor Remark =========
exports.createDoctorRemark = async (req, res) => {
    try {
        const { patientId, remark } = req.body;
        const remarkAddedBy = req.user;
        const result = await doctorRemarkServices.createDoctorRemark(patientId, remarkAddedBy, remark);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== View Doctor Remark by ID =========
exports.getDoctorRemarkById = async (req, res) => {
    try {
        const remarkId = req.params.remarkId;

        const result = await doctorRemarkServices.getDoctorRemarkById(remarkId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Doctor Remarks for a Patient =========
exports.getAllDoctorRemarks = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await doctorRemarkServices.getAllDoctorRemarks(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Doctor Remark by ID =========
exports.updateDoctorRemark = async (req, res) => {
    try {
        const { remark } = req.body;
        const remarkId = req.params.remarkId;
        const remarkAddedBy = req.user;
        const result = await doctorRemarkServices.updateDoctorRemark(remarkId, remark,remarkAddedBy);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Delete Doctor Remark by ID =========
exports.deleteDoctorRemark = async (req, res) => {
    try {
        const remarkId = req.params.remarkId;
        const result = await doctorRemarkServices.deleteDoctorRemark(remarkId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
