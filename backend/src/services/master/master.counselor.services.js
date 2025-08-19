const CounselorModel = require('../../models/master/master.counselor.model');

// ========== Add Counselor ==========
async function addCounselor(name, email, mobileNumber, gender) {
    try {
        const existingCounselor = await CounselorModel.findOne({ email });

        if (existingCounselor) {
            return {
                success: false,
                message: "COUNSELOR ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newCounselor = new CounselorModel({ name, email, mobileNumber, gender });
        await newCounselor.save();

        return {
            success: true,
            message: "COUNSELOR REGISTERED SUCCESSFULLY",
            Counselor: newCounselor,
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

// ========== Get All Counselors ==========
async function getAllCounselors(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const total = await CounselorModel.countDocuments();
        const counselors = await CounselorModel.find().skip(skip).limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY RETRIEVED",
            Counselors: counselors,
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

// ========== Get Counselor By Id ==========
async function getCounselorById(counselorId) {
    try {
        const counselor = await CounselorModel.findById(counselorId);

        if (!counselor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Counselor: counselor,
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

// ========== Update Counselor ==========
async function updateCounselor(counselorId, name, email, mobileNumber, gender) {
    try {
        const counselor = await CounselorModel.findByIdAndUpdate(
            counselorId,
            { $set: { name, email, mobileNumber, gender } },
            { new: true }
        );

        if (!counselor) {
            return {
                success: false,
                message: "COUNSELOR NOT REGISTERED!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "COUNSELOR UPDATED SUCCESSFULLY",
            Counselor: counselor,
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

// ========== Delete Counselor ==========
async function deleteCounselor(counselorId) {
    try {
        const counselor = await CounselorModel.findByIdAndDelete(counselorId);

        if (!counselor) {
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

// ========== Search Counselor ==========
async function searchCounselor(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = searchQuery ? {
            $or: [
                { name: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } },
                { mobileNumber: { $regex: searchQuery, $options: 'i' } },
                { gender: { $regex: searchQuery, $options: 'i' } },
            ]
        } : {};

        const total = await CounselorModel.countDocuments(searchFilter);
        const counselors = await CounselorModel.find(searchFilter).skip(skip).limit(limit);

        if (counselors.length === 0) {
            return {
                success: false,
                message: "No counselors found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Counselors: counselors,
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

module.exports = { addCounselor, getAllCounselors, getCounselorById, updateCounselor, deleteCounselor, searchCounselor };
