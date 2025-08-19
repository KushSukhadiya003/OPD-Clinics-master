const treatmentModel = require('../../models/Clinical/TreatmentModel');
const authModel = require('../../models/auth/authModel');

//========= Add tratement ===============
const addTreatment = async (patientId,treatmentAddedBy,treatmentName) => {
    try {
        
        const newTreatment = new treatmentModel({
            patientId, treatmentAddedBy, treatmentName
        });

        await newTreatment.save();
        return {
            success: true,
            message: "TREATMENT ADDED SUCCESSFULLY",
            Treatment: newTreatment,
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

//========= View treatment ===============
const viewTreatment = async (treatmentId) => {
    try {
        const treatment = await treatmentModel.findById(treatmentId);
        if (!treatment) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        const authData = await authModel.findById(treatment.treatmentAddedBy)
        return {
            success: true,
            message: "TREATMENT GET SUCCESSFULLY",
            treatmentData: treatment,
            authData: authData, 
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
//========= View All treatment ===============
const viewAllTreatment = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const total = await treatmentModel.countDocuments({ patientId });

        const treatments = await treatmentModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({createdAt:-1});

        if (!treatments || treatments.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const updatedTreatments = await Promise.all(treatments.map(async (treatment) => {
            if (treatment.treatmentAddedBy) {
                const addedByUser = await authModel.findById(treatment.treatmentAddedBy);
                return {
                    ...treatment._doc,
                    authdata: addedByUser.name || null, 
                };
            } else {
                return {
                    ...treatment._doc,
                    authdata: null, 
                };
            }
        }));

        return {
            success: true,
            message: "TREATMENT GET SUCCESSFULLY",
            treatmentData: updatedTreatments,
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

//========= Delete treatment ===============
const deleteTreatment = async(treatmentId) => {
    try{
        const treatment = await treatmentModel.findByIdAndDelete(treatmentId);
        if(!treatment || treatment.length == 0){
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        return {
            success: true,
            message: "TREATMENT DELETED SUCCESSFULLY",
            treatmentData: treatment,
            status: 201,
        };
        
    }catch(error){
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function updateTreatment(treatmentId, treatmentName,treatmentAddedBy) {
    try {
        
        const treatment = await treatmentModel.findByIdAndUpdate(
            treatmentId,
            { $set: { treatmentName,treatmentAddedBy } },
            { new: true }
        );

        if (!treatment) {
            return {
                success: false,
                message: "TREATMENT NOT FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "TREATMENT UPDATED SUCCESSFULLY",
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


module.exports = { addTreatment, viewTreatment,viewAllTreatment, deleteTreatment, updateTreatment };


