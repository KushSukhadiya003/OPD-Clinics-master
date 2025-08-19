const ServiceModel = require('../../models/master/master.service.model');

// ========== Add Service ==========
async function addService(serviceName, serviceType, serviceAmount, serviceGst) {
    try {
        const existingService = await ServiceModel.findOne({ serviceName });

        if (existingService) {
            return {
                success: false,
                message: "SERVICE ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newService = new ServiceModel({ serviceName, serviceType, serviceAmount, serviceGst });
        await newService.save();

        return {
            success: true,
            message: "SERVICE REGISTERED SUCCESSFULLY",
            Service: newService,
            status: 201,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get All Services ==========
async function getAllServices(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const total = await ServiceModel.countDocuments();
        const services = await ServiceModel.find().skip(skip).limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY RETRIEVED",
            Services: services,
            status: 200,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get All Services Without Pagination ==========
async function getAllServicesWithoutPagination() {
    try {
        const services = await ServiceModel.find();

        if(!services) {
            return {
                status: 404,
                message: "DATA NOT FOUND!"
            }
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY RETRIEVED",
            Services: services,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get Service By Id ==========
async function getServiceById(serviceId) {
    try {
        const service = await ServiceModel.findById(serviceId);

        if (!service) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Service: service,
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Update Service ==========
async function updateService(serviceId, serviceName, serviceType, serviceAmount, serviceGst) {
    try {
        const service = await ServiceModel.findByIdAndUpdate(
            serviceId,
            { $set: { serviceName, serviceType, serviceAmount, serviceGst } },
            { new: true }
        );

        if (!service) {
            return {
                success: false,
                message: "SERVICE NOT REGISTERED!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "SERVICE UPDATED SUCCESSFULLY",
            Service: service,
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Delete Service ==========
async function deleteService(serviceId) {
    try {
        const service = await ServiceModel.findByIdAndDelete(serviceId);

        if (!service) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA DELETED SUCCESSFULLY",
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Search Service ==========
async function searchService(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = searchQuery ? {
            serviceName: { $regex: searchQuery, $options: 'i' }
        } : {};

        const total = await ServiceModel.countDocuments(searchFilter);
        const services = await ServiceModel.find(searchFilter).skip(skip).limit(limit);

        if (services.length === 0) {
            return {
                success: false,
                message: "No services found matching your search criteria.",
                status: 404,
            };
        }
        
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Services: services,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Search Service Without Pagination ==========
async function searchServiceWithoutPagination(searchQuery) {
    try {
        const searchFilter = searchQuery ? {
            serviceName: { $regex: searchQuery, $options: 'i' }
        } : {};

        const services = await ServiceModel.find(searchFilter)

        if (!services) {
            return {
                success: false,
                message: "No services found matching your search criteria.",
                status: 404,
            };
        }
        
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Services: services,
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

module.exports = { addService, getAllServices, getServiceById, updateService, deleteService, searchService, getAllServicesWithoutPagination, searchServiceWithoutPagination };
