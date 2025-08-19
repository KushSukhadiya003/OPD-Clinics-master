const treatmentinfoModel = require('../../models/Clinical/treatmentInfoModel');
const authModel = require('../../models/auth/authModel');

// ========== Add Treatment Info ===============

const addTreatmentInfo = async (data) => {
    try {
        const newTreatmentInfo = new treatmentinfoModel(data);
        await newTreatmentInfo.save();

        return {
            success: true,
            message: "TREATMENT INFO ADDED SUCCESSFULLY",
            treatmentInfo: newTreatmentInfo,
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
};

//======== Delete Treatment Info =============
const deleteTreatmentInfo = async (treatmentInfoId) => {
    try {
        const treatmentInfo = await treatmentinfoModel.findByIdAndDelete(treatmentInfoId);

        if (!treatmentInfo) {
            return {
                success: false,
                message: "TREATMENT INFO NOT FOUND",
                status: 404,
            };
        }

        return {
            success: true,
            message: "TREATMENT INFO DELETED SUCCESSFULLY",
            treatmentInfo,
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
};

//======== Update Treatment Info =============
const updateTreatmentInfo = async (treatmentInfoId, treatmentInfoData) => {
    try {
        const updatedTreatmentInfo = await treatmentinfoModel.findByIdAndUpdate(
            treatmentInfoId,
            { $set: treatmentInfoData },
            { new: true }
        );

        if (!updatedTreatmentInfo) {
            return {
                success: false,
                message: "TREATMENT INFO NOT FOUND",
                status: 404,
            };
        }

        return {
            success: true,
            message: "TREATMENT INFO UPDATED SUCCESSFULLY",
            treatmentInfo: updatedTreatmentInfo,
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
};

//========= View Treatment Info ===============
const viewTreatmentInfo = async (treatmentInfoId) => {
    try {
        const treatmentInfo = await treatmentinfoModel.findById(treatmentInfoId);

        if (!treatmentInfo) {
            return {
                success: false,
                message: "TREATMENT INFO NOT FOUND",
                status: 404,
            };
        }
        const authData = await authModel.findById(treatmentInfo.infoAddedBy)

        return {
            success: true,
            message: "TREATMENT INFO RETRIEVED SUCCESSFULLY",
            treatmentInfo,
            authData,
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
};

//========= View All Treatment Info ===============
const viewAllTreatmentInfo = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const total = await treatmentinfoModel.countDocuments({ patientId });

        const treatmentInfoList = await treatmentinfoModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        // console.log("treatmentInfoList",treatmentInfoList);
            

        if (!treatmentInfoList || treatmentInfoList.length === 0) {
            return {
                success: false,
                message: "NO TREATMENT INFO FOUND",
                status: 404,
            };
        }

        const updatedTreatmentInfo = await Promise.all(treatmentInfoList.map(async (treatmentInfo) => {
            if (treatmentInfo.infoAddedBy) {
                const addedByUser = await authModel.findById(treatmentInfo.infoAddedBy);
                return {
                    ...treatmentInfo._doc,
                    authdata: addedByUser || null,  
                };
            } else {
                return {
                    ...treatmentInfo._doc,
                    authdata: null,  
                };
            }
        }));

        return {
            success: true,
            message: "TREATMENT INFO RETRIEVED SUCCESSFULLY",
            totalPages: Math.ceil(total / limit),  
            totalCount: total,  
            currentPage: page,  
            treatmentInfo: updatedTreatmentInfo,  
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
};

//========= search by Doctorname ============
async function searchByDoctor(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchFilter = searchQuery ? {
            doctor: { $regex: searchQuery, $options: 'i' } 
        } : {};

        const total = await treatmentinfoModel.countDocuments(searchFilter);

        const treatmentInfos = await treatmentinfoModel.find(searchFilter)
            .skip(skip)    
            .limit(limit)  
            .sort({ createdAt: -1 }); 

        if (treatmentInfos.length === 0) {
            return {
                success: false,
                message: "No treatment information found matching the doctor name.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Treatment information retrieved successfully.",
            treatmentInfos,
            totalCount: total,               
            totalPages: Math.ceil(total / limit), 
            currentPage: page,              
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}


module.exports = {
    addTreatmentInfo,
    deleteTreatmentInfo,
    updateTreatmentInfo,
    viewTreatmentInfo,
    viewAllTreatmentInfo,
    searchByDoctor
};

