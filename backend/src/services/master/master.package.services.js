const packageModel = require('../../models/master/master.parameter.model');

// ========== Add Packages ==========
async function addPackage(packageName, services) {
    try {
        
        const findPackage = await packageModel.findOne({packageName});

        if (findPackage) {
            return {
                success: false,
                message: "PACKAGE NAME ALREADY REGISTERED!",
                status: 409,
            };
        } else if (!services) {
            return {
                message: "Please Enter Service",
                success: false,
                status: 400
            };
        }

        const totalseating = services.reduce((total, service) => {
            return total + parseInt(service.seating, 10);
        }, 0);

        const newPackage = new packageModel({ packageName, services, totalseating: totalseating.toString() });
        await newPackage.save();

        return {
            success: true,
            message: "PACKAGE ADDED SUCCESSFULLY",
            Packages: newPackage,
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

// ========== Get All Packages ==========
async function getAllPackage(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;
        const total = await packageModel.countDocuments();

        const packages = await packageModel.find().skip(skip).limit(limit);

        if (packages.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Packages: packages,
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

// ======== Get Package By Id ==========
async function getPackageById(packageId) {
    try {
        const existingpackage = await packageModel.findById(packageId);

        if (!existingpackage) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Package: existingpackage,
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

// ======== Update Package ==========
async function updatePackage(packageId, totalseating, packageName) {
    try {

        const findPackage = await packageModel.findById(packageId);

        if (!findPackage) {
            return {
                success: false,
                message: "PACKAGE NOT FOUND!",
                status: 404,
            };
        }

        const package = await packageModel.findByIdAndUpdate(
            packageId,
            { $set: { packageName, totalseating } },
            { new: true }
        );

        return {
            success: true,
            message: "PACKAGE UPDATED SUCCESSFULLY",
            Package: package.totalseating,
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

// ========== Delete Package ==========
async function deletePackage(packageId) {
    try {
        const packageFind = await packageModel.findById(packageId);

        if (!packageFind) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
    
        const package = await packageModel.findByIdAndDelete(packageId);

        return {
            success: true,
            message: "PACKAGE DELETED SUCCESSFULLY",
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

// ========== Search Package ==========
async function searchPackage(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = searchQuery ? {
            packageName: { $regex: searchQuery, $options: 'i' }
        } : {};

        const total = await packageModel.countDocuments(searchFilter);
        const package = await packageModel.find(searchFilter).skip(skip).limit(limit);

        if (package.length === 0) {
            return {
                success: false,
                message: "No Package found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Package: package,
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


module.exports = { addPackage, getAllPackage, getPackageById, updatePackage, deletePackage, searchPackage }