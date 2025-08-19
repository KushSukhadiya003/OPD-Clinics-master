const ServiceService = require('../../services/master/master.service.services');

// =========== Add Service ===========
exports.addService = async (req, res) => {
    const { serviceName, serviceType, serviceAmount, serviceGst } = req.body;

    try {
        const result = await ServiceService.addService(serviceName, serviceType, serviceAmount, serviceGst);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Get All Services ===========
exports.getAllServices = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const result = await ServiceService.getAllServices(page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Services Without Pagination ==========
exports.getAllServicesWithoutPagination = async (req, res) => {
    try {
        const result = await ServiceService.getAllServicesWithoutPagination();
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Get Service By Id ===========
exports.getServiceById = async (req, res) => {
    try {
        const serviceId = req.params.id;
        const result = await ServiceService.getServiceById(serviceId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Update Service ===========
exports.updateService = async (req, res) => {
    const { serviceId, serviceName, serviceType, serviceAmount, serviceGst } = req.body;

    try {
        const result = await ServiceService.updateService(serviceId, serviceName, serviceType, serviceAmount, serviceGst);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Delete Service ===========
exports.deleteService = async (req, res) => {
    const serviceId = req.params.id;

    try {
        const result = await ServiceService.deleteService(serviceId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Search Service ===========
exports.searchService = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';

        const result = await ServiceService.searchService(page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Search Service Without Pagination ==========
exports.searchServiceWithoutPagination = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';

        const result = await ServiceService.searchServiceWithoutPagination(searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};