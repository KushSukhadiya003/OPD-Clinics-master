const treatmentInfoServices = require('../../services/Clinical/treatmentInfoServices');

// ========== Add Treatment Info ==========

exports.addTreatmentInfo = async (req, res) => {
    try {
        const { patientId, branch, doctor, counselor, skintherapist, lasertherapist, LHRtherapist, procedure, bodypart, skintype, machine, noOfsession, hairDensity, power, shortCount, remark } = req.body;
        const infoAddedBy = req.user; 

        const result = await treatmentInfoServices.addTreatmentInfo({ patientId, infoAddedBy, branch, doctor, counselor, skintherapist, lasertherapist, LHRtherapist, procedure, bodypart, skintype, machine, noOfsession, hairDensity, power, shortCount, remark });
        
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//======== Delete Treatment Info =============

exports.deleteTreatmentInfo = async (req, res) => {
    try {
        const treatmentInfoId = req.params.treatmentInfoId;
        const result = await treatmentInfoServices.deleteTreatmentInfo(treatmentInfoId);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//======== Update Treatment Info =============

exports.updateTreatmentInfo = async (req, res) => {
    try {
        const treatmentInfoId = req.params.treatmentInfoId;
        const infoAddedBy = req.user; 

        const { branch, doctor, counselor, skintherapist, lasertherapist, LHRtherapist, procedure, bodypart, skintype, machine, noOfsession, hairDensity, power, shortCount, remark } = req.body;

        const result = await treatmentInfoServices.updateTreatmentInfo(treatmentInfoId, {branch, doctor, counselor, skintherapist, lasertherapist, LHRtherapist, procedure, bodypart, skintype, machine, noOfsession, hairDensity, power, shortCount, remark,infoAddedBy});
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//========= View Treatment Info ===============

exports.viewTreatmentInfo = async (req, res) => {
    try {
        const treatmentInfoId = req.params.treatmentInfoId;
        const result = await treatmentInfoServices.viewTreatmentInfo(treatmentInfoId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//========= View All Treatment Info ===============
exports.viewAllTreatmentInfo = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
    
        const result = await treatmentInfoServices.viewAllTreatmentInfo(patientId,page, limit);
    
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}
 //========= search teratment ===================

exports.searchByDoctor = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await treatmentInfoServices.searchByDoctor(page,limit,searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

