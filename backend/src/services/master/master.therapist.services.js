const therapistModel = require('../../models/master/master.therapist.model');
const authModel = require('../../models/auth/authModel')

// ========== Add Therapist ==========
async function addTherapist(therapist, descraption) {
    try {

        const existingTherapist = await therapistModel.findOne({ therapist });

        if (existingTherapist) {
            return {
                success: false,
                message: "THERAPIST ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newTherapist = new therapistModel({
            therapist, descraption
        });

        await newTherapist.save();

        return {
            success: true,
            message: "THERAPIST REGISTERED SUCCESSFULLY",
            Therapist: newTherapist,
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

// ========== Get All Therapist ==========
async function getAllTherapist() {
    try {
        // page = Math.max(parseInt(page, 10), 1);
        // limit = Math.max(parseInt(limit, 10), 1);

        // const skip = (page - 1) * limit;

        // const total = await therapistModel.countDocuments();

        const existingTherapist = await authModel.find({type:"Therapist"});

        if (!existingTherapist) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        // const Therapist = await authModel.find()
            // .skip(skip)
            // .limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            existingTherapist,
            status: 200,
            // totalCount: total,
            // totalPages: Math.ceil(total / limit),
            // currentPage: page,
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

// ========== Get Therapist By Id ==========
async function getTherapistById(therapistId) {
    try {

        const existingTherapist = await therapistModel.findById( therapistId );

        if (!existingTherapist) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const Therapist = await therapistModel.findById(therapistId);

        return {
            success: true,
            message: "DATA REGISTERED SUCCESSFULLY",
            Therapist,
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

// ========== Update Therapist ==========
async function updateTherapist(therapist, descraption, therapistId) {
    try {

        const existingTherapist = await therapistModel.findById( therapistId );

        if (!existingTherapist) {
            return {
                success: false,
                message: "THERAPIST NOT REGISTERED!",
                status: 404,
            };
        }

        const updateTherapist = await therapistModel.findByIdAndUpdate(therapistId, { $set: {
            therapist, descraption
        } }, { new: true });

        return {
            success: true,
            message: "THERAPIST REGISTERED SUCCESSFULLY",
            Therapist: updateTherapist,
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

// ========== Delete Therapist ==========
async function deleteTherapist(therapistId) {
    try {

        const existingTherapist = await therapistModel.findById( therapistId );

        if (!existingTherapist) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const deleteTherapist = await therapistModel.findByIdAndDelete(therapistId)

        return {
            success: true,
            message: "DATA DELETE SUCCESSFULLY",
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

// ========== Search Therapist ==========
async function searchTherapist(searchQuery) {
    try {
        let searchFilter = { $and: [] };

        // Check if a search query is provided
        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { name: { $regex: searchQuery, $options: 'i' } } // Adjust this if your field is named differently
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        // Add type condition for Therapist
        searchFilter.$and.push({ type: 'Therapist' });

        // If no search filters are applied, reset the filter
        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        // Find therapists based on the constructed search filter
        const existingTherapist = await authModel.find(searchFilter);

        // Check if any therapists were found
        if (existingTherapist.length === 0) {
            return {
                success: false,
                message: "No therapists found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Therapists retrieved successfully",
            existingTherapist, // Change the key name if needed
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


module.exports = { addTherapist, getAllTherapist, getTherapistById, updateTherapist, deleteTherapist, searchTherapist }