const parameterMsaterModel = require('../../models/master/master.parameter.model');
const parametersModel = require('../../models/Clinical/parametersModel');
const authModel = require('../../models/auth/authModel');

exports.createParameter = async (patientId, parameterAddedBy, title, unit) => {
    try {
        // 1. Check if master parameter exists (case-insensitive title + exact unit)
        const existingMasterParam = await parameterMsaterModel.findOne({
            title: { $regex: new RegExp(`^${title}$`, 'i') },
            unit: unit,
        });

        // 2. If not, add to master
        if (!existingMasterParam) {
            const newMaster = new parameterMsaterModel({ title, unit });
            await newMaster.save();
        }

        // 3. Save to clinical parameter
        const newParameter = new parametersModel({
            patientId,
            parameterAddedBy,
            title,
            unit,
        });

        await newParameter.save();

        return {
            success: true,
            message: 'Parameter created successfully',
            status: 201,
            parameterData: newParameter,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: 'Failed to create parameter',
            status: 500,
        };
    }
};

// ======== View Parameter =========
exports.getParameterById = async (parameterId) => {
    try {
        const parameter = await parametersModel.findById(parameterId);
        if (!parameter) {
            return {
                success: false,
                message: "Parameter not found",
                status: 404,
            };
        }
        const authData = await authModel.findById(parameter.parameterAddedBy)

        return {
            success: true,
            message: "Parameter retrieved successfully",
            status: 200,
            parameterData: parameter,
            authData: authData
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve parameter",
            status: 500,
        };
    }
};

// ======== Get All Parameters =========
exports.getAllParameters = async (patientId, page, limit) => {
    try {

        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const parameters = await parametersModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await parametersModel.countDocuments({ patientId });

        if (!parameters || parameters.length === 0) {
            return {
                success: false,
                message: "No Parameters found",
                status: 404,
            };
        }

        const updatedParameters = await Promise.all(parameters.map(async (parameter) => {
            if (parameter.parameterAddedBy) {
                const addedByUser = await authModel.findById(parameter.parameterAddedBy);
                return {
                    ...parameter._doc,
                    authdata: addedByUser || null,
                };
            } else {
                return {
                    ...parameter._doc,
                    authdata: null,
                };
            }
        }));

        return {
            success: true,
            message: "Parameters retrieved successfully",
            status: 200,
            parametersData: updatedParameters,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve parameters",
            status: 500,
        };
    }
};




// ======== Update Parameter =========
exports.updateParameter = async (parameterId, title, unit, parameterAddedBy) => {
    try {
        // 1. Ensure the master record exists
        const existingMasterParam = await parameterMsaterModel.findOne({
            title: { $regex: new RegExp(`^${title}$`, 'i') },
            unit: unit,
        });

        // 2. If it doesn't exist, add to master
        if (!existingMasterParam) {
            const newMaster = new parameterMsaterModel({ title, unit });
            await newMaster.save();
        }

        // 3. Update clinical parameter
        const updatedParameter = await parametersModel.findByIdAndUpdate(parameterId, {
            $set: {
                title: title,
                unit: unit,
                parameterAddedBy: parameterAddedBy,
            }
        }, { new: true });

        if (!updatedParameter) {
            return {
                success: false,
                message: "Parameter not found or update failed",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Parameter updated successfully",
            status: 200,
            parameterData: updatedParameter,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update parameter",
            status: 500,
        };
    }
};

// ======== Delete Parameter =========
exports.deleteParameter = async (parameterId) => {
    try {
        const deletedParameter = await parametersModel.findByIdAndDelete(parameterId);
        if (!deletedParameter) {
            return {
                success: false,
                message: "Parameter not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Parameter deleted successfully",
            status: 200,
            parameterData: deletedParameter,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete parameter",
            status: 500,
        };
    }
};
