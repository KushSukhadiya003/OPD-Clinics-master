// controllers/fileCharge.controller.js
const fileChargeService = require('../../services/master/master.filecharge');

// ========== Add FileCharge ==========
exports.registerFileCharge = async (req, res) => {
    const { fileName, fileCharge } = req.body;

    try {
        const result = await fileChargeService.registerFileCharge(fileName, fileCharge);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ========== Get All File Charges ==========
exports.getAllFileCharges = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const result = await fileChargeService.getAllFileCharges(page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ========== Get FileCharge By Id ==========
exports.getFileChargeById = async (req, res) => {
    const fileChargeId = req.params.id;
    try {
        const result = await fileChargeService.getFileChargeById(fileChargeId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ========== Update FileCharge ==========
exports.updateFileCharge = async (req, res) => {
    const { fileName, fileCharge, fileChargeId } = req.body;
    try {
        const result = await fileChargeService.updateFileCharge(fileName, fileCharge, fileChargeId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ========== Delete FileCharge ==========
exports.deleteFileCharge = async (req, res) => {
    const fileChargeId = req.params.id;
    try {
        const result = await fileChargeService.deleteFileCharge(fileChargeId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

// ========== Search File Charge ==========
exports.searchFileCharge = async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';

    try {
        const result = await fileChargeService.searchFileCharge(page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All File Charges For Drop Down ==========
exports.getAllFileChargesForDropDown = async (req, res) => {
    try {
        const result = await fileChargeService.getAllFileChargesForDropDown();
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Search File Charge For DropDown ==========
exports.searchFileChargeForDropDown = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const result = await fileChargeService.searchFileChargeForDropDown(searchQuery);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
