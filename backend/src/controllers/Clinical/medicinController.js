const patientMedicineService = require('../../services/Clinical/medicinServices');

exports.addPatientMedicines = async (req, res) => {
    try {
        const { patientId, medicineIds, medicineNames } = req.body;
        const medicinAddedBy = req.user; 

        // Validate only if medicineIds is sent
        if (medicineIds && !Array.isArray(medicineIds)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medicine IDs format. Expected an array.",
                status: 400,
            });
        }

        // Validate only if medicineNames is sent
        if (medicineNames && !Array.isArray(medicineNames)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medicine names format. Expected an array.",
                status: 400,
            });
        }

        const result = await patientMedicineService.addPatientMedicines(
            patientId,
            medicineIds,
            medicineNames,
            medicinAddedBy
        );

        return res.status(result.status).json(result);

    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            status: 500,
        });
    }
};


exports.viewPatientMedicines = async (req,res)=>{
    try {
        const patientMedicinId = req.params.patientMedicinId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;        

        const result = await patientMedicineService.viewPatientMedicines(patientMedicinId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            status: 500,
        });
    }
}

exports.updatePatientMedicine = async (req, res) => {
    try {
        const medicinAddedBy = req.user; 
        const patientMedicinId = req.params.patientMedicinId; // ID of the patient medicine
        const { medicinId, medicinName, dose, qty, remark } = req.body; // Details to update
        console.log("Updating medicine:", { medicinId, medicinName, dose, qty });
        
        const result = await patientMedicineService.updatePatientMedicine(patientMedicinId, medicinId, medicinAddedBy,{ medicinName, dose, qty,remark });
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};



exports.deletePatientMedicines = async (req, res) => {
    try {
        const patientMedicinId = req.params.patientMedicinId;
        const {deleteMedicinId} = req.body; 
        console.log("deleteMedicinId",deleteMedicinId);
        
        const result = await patientMedicineService.deletePatientMedicines(patientMedicinId,deleteMedicinId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.printMedicin = async (req,res) => {
    try {
        const patientId = req.params.patientId;
        const {medIds} = req.body;
        const result = await patientMedicineService.printMedicin(patientId,medIds);
        return res.status(result.status).json(result);
    }catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}


exports.getGroupedMedicineData = async (req, res) => {
    try {
        const  patientId  = req.params.id;
        const result = await patientMedicineService.getGroupedMedicineByDate(patientId);
        return res.status(result.status).json(result);
        
    } catch (error) {
        console.error("Error fetching grouped medicine data:", error);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};
