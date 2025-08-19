// services/fileCharge.service.js
const FileChargeModel = require('../../models/master/master.filecharge.model');

// ========== Add FileCharge ==========
async function registerFileCharge(fileName, fileCharge) {
    try {
        const existingFileCharge = await FileChargeModel.findOne({ fileName });

        if (existingFileCharge) {
            return {
                success: false,
                message: "FILE CHARGE ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newFileCharge = new FileChargeModel({
            fileName,
            fileCharge
        });

        await newFileCharge.save();

        return {
            success: true,
            message: "FILE CHARGE REGISTERED SUCCESSFULLY",
            data: newFileCharge,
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

// ========== Get All File Charges ==========
async function getAllFileCharges(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;

        const total = await FileChargeModel.countDocuments();
        const fileCharges = await FileChargeModel.find().skip(skip).limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY RETRIEVED",
            fileCharges,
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

// ========== Get FileCharge By Id ==========
async function getFileChargeById(fileChargeId) {
    try {
        const existingFileCharge = await FileChargeModel.findById(fileChargeId);

        if (!existingFileCharge) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            data: existingFileCharge,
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

// ========== Update FileCharge ==========
async function updateFileCharge(fileName, fileCharge, fileChargeId) {
    try {
        const existingFileCharge = await FileChargeModel.findById(fileChargeId);

        if (!existingFileCharge) {
            return {
                success: false,
                message: "FILE CHARGE NOT REGISTERED!",
                status: 404,
            };
        }

        const updatedFileCharge = await FileChargeModel.findByIdAndUpdate(fileChargeId, {
            $set: { fileName, fileCharge }
        }, { new: true });

        return {
            success: true,
            message: "FILE CHARGE UPDATED SUCCESSFULLY",
            data: updatedFileCharge,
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

// ========== Delete FileCharge ==========
async function deleteFileCharge(fileChargeId) {
    try {
        const existingFileCharge = await FileChargeModel.findById(fileChargeId);

        if (!existingFileCharge) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await FileChargeModel.findByIdAndDelete(fileChargeId);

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

// ========== Search File Charge ==========
async function searchFileCharge(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $or: [] }; // Start with an empty OR array

        if (searchQuery) {
            // Check if the searchQuery can be parsed to a number
            const isNumber = !isNaN(searchQuery) && searchQuery.trim() !== '';
            if (isNumber) {
                searchFilter.$or.push({ fileCharge: Number(searchQuery) }); // Add as a number
            }
            // Always include string-based searches
            searchFilter.$or.push(
                { fileName: { $regex: searchQuery, $options: 'i' } } // case-insensitive search
            );
        }

        const total = await FileChargeModel.countDocuments(searchFilter);
        const fileCharges = await FileChargeModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (fileCharges.length === 0) {
            return {
                success: false,
                message: "No file charge found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "FILE CHARGES RETRIEVED SUCCESSFULLY",
            fileCharges: fileCharges,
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


// ========== Get All File Charges For Drop Down ==========
async function getAllFileChargesForDropDown() {
    try {
        const fileCharges = await FileChargeModel.find();

        if (fileCharges.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY RETRIEVED",
            fileCharges,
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

//======== Search File Charge For DropDown ==========
async function searchFileChargeForDropDown(searchQuery) {
    try {
        let searchFilter = {};

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { fileName: { $regex: searchQuery, $options: 'i' } },
                ]
            };

            // Check if the searchQuery can be parsed as a number
            const parsedCharge = parseFloat(searchQuery);
            if (!isNaN(parsedCharge)) {
                searchConditions.$or.push({ fileCharge: parsedCharge });
            }

            searchFilter = searchConditions;
        }

        const fileCharges = await FileChargeModel.find(searchFilter);

        if (fileCharges.length === 0) {
            return {
                success: false,
                message: "No file charges found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "FILE CHARGES RETRIEVED SUCCESSFULLY",
            fileCharges: fileCharges,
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



module.exports = { registerFileCharge, getAllFileCharges, getFileChargeById, updateFileCharge, deleteFileCharge, searchFileCharge, getAllFileChargesForDropDown, searchFileChargeForDropDown };
