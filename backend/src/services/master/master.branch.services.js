const branchModel = require('../../models/master/master.branch.model');
const appointmentModel = require('../../models/Receptionist/AppointmentModel');

// ========== Add Branch ==========
async function addBranch(branchName, branchLocation) {
    try {
        const existingBranch = await branchModel.findOne({ branchName });

        if (existingBranch) {
            return {
                success: false,
                message: "BRANCH ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newBranch = new branchModel({
            branchName,
            branchLocation,
        });

        await newBranch.save();

        return {
            success: true,
            message: "BRANCH REGISTERED SUCCESSFULLY",
            Branch: newBranch,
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

// ========== Get All Branches ==========
async function getAllBranches(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;
        const total = await branchModel.countDocuments();

        const branches = await branchModel.find().skip(skip).limit(limit);

        if (branches.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Branches: branches,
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

// ========== Get All Branches ==========
async function dropDownGetAllBranches() {
    try {
        const branches = await branchModel.find();

        if (branches.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Branches: branches,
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

// ========== Get Branch By Id ==========
async function getBranchById(branchId) {
    try {
        const existingBranch = await branchModel.findById(branchId);

        if (!existingBranch) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Branch: existingBranch,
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

// ========== Update Branch ==========
async function updateBranch(branchId, branchName, branchLocation) {
    try {
        const existingBranch = await branchModel.findById(branchId);

        if (!existingBranch) {
            return {
                success: false,
                message: "BRANCH NOT REGISTERED!",
                status: 404,
            };
        }
        const oldBranch = existingBranch.branchName;
        const oldBranchAddress = existingBranch.branchLocation;
        
        const updatedBranch = await branchModel.findByIdAndUpdate(
            branchId,
            { $set: { branchName, branchLocation } },
            { new: true }
        );

        await appointmentModel.updateMany(
            {
                branch: oldBranch,  // Match the old branch name
                branchAddress: oldBranchAddress  // Match the old branch location
            },
            {
                $set: { branch: branchName, branchAddress: branchLocation }  // Set new branch details
            }
        );

        return {
            success: true,
            message: "BRANCH UPDATED SUCCESSFULLY",
            Branch: updatedBranch,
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

// ========== Delete Branch ==========
async function deleteBranch(branchId) {
    try {
        const existingBranch = await branchModel.findById(branchId);

        if (!existingBranch) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await branchModel.findByIdAndDelete(branchId);

        return {
            success: true,
            message: "BRANCH DELETED SUCCESSFULLY",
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

// ========== Search Branch ==========
async function searchBranch(page,limit,searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { branchName: { $regex: searchQuery, $options: 'i' } },
                    { branchLocation: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await branchModel.countDocuments(searchFilter);

        const branches = await branchModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (branches.length === 0) {
            return {
                success: false,
                message: "No branches found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "BRANCHES RETRIEVED SUCCESSFULLY",
            Branches: branches,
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

// =========== Search Branch For DropDown ===========
async function searchBranchForDropDown(searchQuery) {
    try {

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { branchName: { $regex: searchQuery, $options: 'i' } },
                    { branchLocation: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }


        const branches = await branchModel.find(searchFilter)

        if (branches.length === 0) {
            return {
                success: false,
                message: "No branches found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "BRANCHES RETRIEVED SUCCESSFULLY",
            Branches: branches,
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

module.exports = { addBranch, getAllBranches, getBranchById, updateBranch, deleteBranch, searchBranch, dropDownGetAllBranches, searchBranchForDropDown };
