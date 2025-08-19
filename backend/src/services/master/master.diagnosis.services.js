const diagnosisModel = require('../../models/master/master.diagnosis.model');

// ========== Add diagnosis ==========
async function addDiagnosis(diagnosis) {
    try {
        const existingDiagnosis = await diagnosisModel.findOne({ diagnosis });

        if (existingDiagnosis) {
            return {
                success: false,
                message: "DIAGNOSIS ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newDiagnosis = new diagnosisModel({
            diagnosis
        });

        await newDiagnosis.save();

        return {
            success: true,
            message: "DIAGNOSIS REGISTERED SUCCESSFULLY",
            Diagnosis: newDiagnosis,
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

// ========== Get All Diagnosis ==========
async function getAllDiagnosis(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;

        const total = await diagnosisModel.countDocuments();

        const existingDiagnosis = await diagnosisModel.find();

        if (!existingDiagnosis) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const diagnosis = await diagnosisModel.find()
            .skip(skip)
            .limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Diagnosis: diagnosis,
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

// ======= Get All Diagnosis For DropDown =======
async function dropDownGetAllDiagnosis() {
    try {
        const existingDiagnosis = await diagnosisModel.find();

        if (!existingDiagnosis) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const diagnosis = await diagnosisModel.find();

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Diagnosis: diagnosis,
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

// ========== Get Diagnosis By Id ==========
async function getDiagnosisById(diagnosisId) {
    try {
        const existingDiagnosis = await diagnosisModel.findById(diagnosisId);

        if (!existingDiagnosis) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA REGISTERED SUCCESSFULLY",
            Diagnosis: existingDiagnosis,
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

// ========== Update Diagnosis ==========
async function updateDiagnosis(diagnosis, diagnosisId) {
    try {
        const existingDiagnosis = await diagnosisModel.findById(diagnosisId);

        if (!existingDiagnosis) {
            return {
                success: false,
                message: "DIAGNOSIS NOT REGISTERED!",
                status: 404,
            };
        }

        const updatedDiagnosis = await diagnosisModel.findByIdAndUpdate(diagnosisId, { $set: { diagnosis } }, { new: true });

        return {
            success: true,
            message: "DIAGNOSIS UPDATED SUCCESSFULLY",
            Diagnosis: updatedDiagnosis,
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

// ========== Delete Diagnosis ==========
async function deleteDiagnosis(diagnosisId) {
    try {
        const existingDiagnosis = await diagnosisModel.findById(diagnosisId);

        if (!existingDiagnosis) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await diagnosisModel.findByIdAndDelete(diagnosisId);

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

// ========== Search Diagnosis ==========
async function searchDiagnosis(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { diagnosis: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await diagnosisModel.countDocuments(searchFilter);

        const diagnosis = await diagnosisModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (diagnosis.length === 0) {
            return {
                success: false,
                message: "No diagnosis found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Diagnosis: diagnosis,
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

// ========== Search Diagnosis WithOut Pagination ==========
async function searchDiagnosisWithoutPagination(searchQuery) {
    try {
        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { diagnosis: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await diagnosisModel.countDocuments(searchFilter);

        const diagnosis = await diagnosisModel.find(searchFilter)

        if (diagnosis.length === 0) {
            return {
                success: false,
                message: "No diagnosis found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Diagnosis: diagnosis,
            totalCount: total,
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

module.exports = { addDiagnosis, getAllDiagnosis, getDiagnosisById, updateDiagnosis, deleteDiagnosis, searchDiagnosis, dropDownGetAllDiagnosis, searchDiagnosisWithoutPagination };