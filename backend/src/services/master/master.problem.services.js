const problemModel = require('../../models/master/master.problem.model');

// ========== Add Problem ==========
async function addProblem(problem) {
    try {

        const existingProblem = await problemModel.findOne({ problem });

        if (existingProblem) {
            return {
                success: false,
                message: "PROBLEM ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newProblem = new problemModel({
            problem
        });

        await newProblem.save();

        return {
            success: true,
            message: "PROBLEM REGISTERED SUCCESSFULLY",
            Problem: newProblem,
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

// ========== Get All Problem ==========
async function getAllProblem(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;

        const total = await problemModel.countDocuments();

        const existingProblem = await problemModel.find();

        if (!existingProblem) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const problem = await problemModel.find()
            .skip(skip)
            .limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Problem: problem,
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

// ======= Get All Problem For DropDown =======
async function dropDownGetAllProblem() {
    try {

        const existingProblem = await problemModel.find();

        if (!existingProblem) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const problem = await problemModel.find()

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            Problem: problem,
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

// ========== Get Problem By Id ==========
async function getProblemById(problemId) {
    try {

        const existingProblem = await problemModel.findById( problemId );

        if (!existingProblem) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA REGISTERED SUCCESSFULLY",
            Problem: existingProblem,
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

// ========== Update Problem ==========
async function updateProblem(problem, problemId) {
    try {

        const existingProblem = await problemModel.findById( problemId );

        if (!existingProblem) {
            return {
                success: false,
                message: "PROBLEM NOT REGISTERED!",
                status: 404,
            };
        }

        const updateProblem = await problemModel.findByIdAndUpdate(problemId , { $set: {
            problem
        } }, { new: true });

        return {
            success: true,
            message: "PROBLEM REGISTERED SUCCESSFULLY",
            Problem: updateProblem,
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

// ========== Delete Problem ==========
async function deleteProblem(problemId) {
    try {

        const existingProblem = await problemModel.findById( problemId );

        if (!existingProblem) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const deleteProblem = await problemModel.findByIdAndDelete(problemId)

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

// ========== Search Problem ==========
async function searchProblem(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { problem: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await problemModel.countDocuments(searchFilter);

        const problem = await problemModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (problem.length === 0) {
            return {
                success: false,
                message: "No problem found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            Problem: problem,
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

// =========== Search Problem For DropDown ===========
async function searchProblemForDropdown(searchQuery) {
    try {

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { problem: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }


        const problem = await problemModel.find(searchFilter)

        if (problem.length === 0) {
            return {
                success: false,
                message: "No problem found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            Problem: problem,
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

module.exports = { addProblem, getAllProblem, getProblemById, updateProblem, deleteProblem, searchProblem, dropDownGetAllProblem,searchProblemForDropdown }