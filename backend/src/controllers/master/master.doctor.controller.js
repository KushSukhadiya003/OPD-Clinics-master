const doctorService = require('../../services/master/master.doctor.services');

// =========== Add Doctor ===========
exports.registerDoctor = async (req, res) => {

    const { name, email, mobilenumber, address, city, clinicsName } = req.body;

    try {
        const result = await doctorService.registerDoctor(name, email, mobilenumber, address, city, clinicsName);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Doctor ==========
exports.getAllDoctor = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await doctorService.getAllDoctor(page, limit);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Doctor Ref For Drop Down ==========
exports.getAllDoctorRefForDropDown = async (req, res) => {
    try {
        const result = await doctorService.getAllDoctorRefForDropDown();

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Doctor For Drop Down ==========
exports.getAllDoctorForDropDown = async (req, res) => {
    try {
        const result = await doctorService.getAllDoctorForDropDown();

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get Doctor By Id ==========
exports.getDoctorById = async (req, res) => {
    try {
        const doctorId = req.params.id
        const result = await doctorService.getDoctorById(doctorId);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Update Doctor ==========
exports.updateDoctor = async (req, res) => {

    const { name, email, mobilenumber, address, city, clinicsName, doctorId } = req.body;

    try {
        const result = await doctorService.updateDoctor(name, email, mobilenumber, address, city, clinicsName, doctorId);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Delete Doctor ==========
exports.deleteDoctor = async (req, res) => {

    const doctorId = req.params.id

    try {
        const result = await doctorService.deleteDoctor(doctorId);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Search Doctor ==========
exports.searchDoctor = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';

        const result = await doctorService.searchDoctor(page, limit, searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//======== Search Doctor For DropDown ==========

exports.searchDoctorForDropDown = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';

        const result = await doctorService.searchBranchForDropDown(searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};