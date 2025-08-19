const packageService = require('../../services/master/master.package.services');

// ======== Add Package ==========
exports.addPackage = async (req, res) => {

    const { packageName, services } = req.body;

    try {
        const result = await packageService.addPackage(packageName, services);
        return res.status(result.status).json(result);
    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Get All Package ==========
exports.getAllPackage = async (req,res) => {
    try{
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const result = await packageService.getAllPackage(page, limit);
        return res.status(200).json(result);
    }catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ======== Get Package By Id ==========
exports.getPackageById = async(req,res)=>{
    try{
        const packageId = req.params.id;
        const result = await packageService.getPackageById(packageId);
        return res.status(500).json(result);
    }catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== Update Package Id ==========
exports.updatePackage = async (req, res) => {
    const { packageId, totalseating, packageName } = req.body;

    try {
        const result = await packageService.updatePackage(packageId, totalseating, packageName);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Delete Package ===========
exports.deletePackage = async (req, res) => {
    const packageId = req.params.id;

    try {
        const result = await packageService.deletePackage(packageId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Search Package ===========
exports.searchPackage = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';

        const result = await packageService.searchPackage(page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
