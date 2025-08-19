const CounselorService = require('../../services/master/master.counselor.services');

// =========== Add Counselor ===========
exports.addCounselor = async (req, res) => {
    const { name, email, mobileNumber, gender } = req.body;

    try {
        const result = await CounselorService.addCounselor(name, email, mobileNumber, gender);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Get All Counselors ===========
exports.getAllCounselors = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const result = await CounselorService.getAllCounselors(page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Get Counselor By Id ===========
exports.getCounselorById = async (req, res) => {
    try {
        const counselorId = req.params.id;
        const result = await CounselorService.getCounselorById(counselorId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Update Counselor ===========
exports.updateCounselor = async (req, res) => {
    const { counselorId, name, email, mobileNumber, gender } = req.body;

    try {
        const result = await CounselorService.updateCounselor(counselorId, name, email, mobileNumber, gender);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Delete Counselor ===========
exports.deleteCounselor = async (req, res) => {
    const counselorId = req.params.id;

    try {
        const result = await CounselorService.deleteCounselor(counselorId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Search Counselor ===========
exports.searchCounselor = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';

        const result = await CounselorService.searchCounselor(page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
