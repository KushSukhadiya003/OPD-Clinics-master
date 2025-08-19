const followupModel = require('../../models/master/msater.followup.model');

// ========== Add Followup ==========
async function addFollowup(followup) {
    try {
        const existingFollowup = await followupModel.findOne({ followup });

        if (existingFollowup) {
            return {
                success: false,
                message: "FOLLOWUP ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newFollowup = new followupModel({ followup });
        await newFollowup.save();

        return {
            success: true,
            message: "FOLLOWUP REGISTERED SUCCESSFULLY",
            Followup: newFollowup,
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

// ========== Get All Followups ==========
async function getAllFollowups(page, limit, search) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = search
            ? { followup: { $regex: search, $options: 'i' } }
            : {};

        const total = await followupModel.countDocuments(searchFilter);

        const followups = await followupModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (!followups || followups.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Followups: followups,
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

// ======= Get All Followups For DropDown =======
async function dropDownGetAllFollowups() {
    try {
        const followups = await followupModel.find();

        if (!followups || followups.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Followups: followups,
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

// ========== Get Followup By Id ==========
async function getFollowupById(followupId) {
    try {
        const existingFollowup = await followupModel.findById(followupId);

        if (!existingFollowup) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Followup: existingFollowup,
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

// ========== Update Followup ==========
async function updateFollowup(followup, followupId) {
    try {
        const existingFollowup = await followupModel.findById(followupId);

        if (!existingFollowup) {
            return {
                success: false,
                message: "FOLLOWUP NOT REGISTERED!",
                status: 404,
            };
        }

        const updatedFollowup = await followupModel.findByIdAndUpdate(
            followupId,
            { $set: { followup } },
            { new: true }
        );

        return {
            success: true,
            message: "FOLLOWUP UPDATED SUCCESSFULLY",
            Followup: updatedFollowup,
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

// ========== Delete Followup ==========
async function deleteFollowup(followupId) {
    try {
        const existingFollowup = await followupModel.findById(followupId);

        if (!existingFollowup) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await followupModel.findByIdAndDelete(followupId);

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

module.exports = {
    addFollowup,
    getAllFollowups,
    dropDownGetAllFollowups,
    getFollowupById,
    updateFollowup,
    deleteFollowup,
};
