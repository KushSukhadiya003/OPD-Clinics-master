const parameterModel = require('../../models/master/master.parameter.model');

// ========== Add Parameter ==========
async function addParameter({ title, unit }) {
    try {
        const existingParameter = await parameterModel.findOne({ title });

        if (existingParameter) {
            return {
                success: false,
                message: "PARAMETER ALREADY EXISTS!",
                status: 409,
            };
        }

        const newParameter = new parameterModel({ title, unit });
        await newParameter.save();

        return {
            success: true,
            message: "PARAMETER ADDED SUCCESSFULLY",
            Parameter: newParameter,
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

// ========== Get All Parameters ==========
async function getAllParameters(page, limit, search) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = search
            ? { title: { $regex: search, $options: 'i' } }
            : {};

        const total = await parameterModel.countDocuments(searchFilter);

        const parameters = await parameterModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (!parameters || parameters.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Parameters: parameters,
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

// ========== Get All Parameters For Dropdown ==========
async function dropDownGetAllParameters() {
    try {
        const parameters = await parameterModel.find();

        if (!parameters || parameters.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Parameters: parameters,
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

// ========== Get Parameter By Id ==========
async function getParameterById(parameterId) {
    try {
        const parameter = await parameterModel.findById(parameterId);

        if (!parameter) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Parameter: parameter,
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

// ========== Update Parameter ==========
async function updateParameter({ title, unit }, parameterId) {
    try {
        const parameter = await parameterModel.findById(parameterId);

        if (!parameter) {
            return {
                success: false,
                message: "PARAMETER NOT FOUND!",
                status: 404,
            };
        }

        const updatedParameter = await parameterModel.findByIdAndUpdate(
            parameterId,
            { $set: { title, unit } },
            { new: true }
        );

        return {
            success: true,
            message: "PARAMETER UPDATED SUCCESSFULLY",
            Parameter: updatedParameter,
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

// ========== Delete Parameter ==========
async function deleteParameter(parameterId) {
    try {
        const parameter = await parameterModel.findById(parameterId);

        if (!parameter) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await parameterModel.findByIdAndDelete(parameterId);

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
    addParameter,
    getAllParameters,
    dropDownGetAllParameters,
    getParameterById,
    updateParameter,
    deleteParameter,
};
