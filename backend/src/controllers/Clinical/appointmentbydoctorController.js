const appointmentDoctorServices  = require('../../services/Clinical/appointmentbydoctorServices');

exports.appointmentByDoctor = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page) || 1; // Get page number from query, default to 1
        const limit = parseInt(req.query.limit) || 10; // Get limit from query, default to 10

        const result = await appointmentDoctorServices.appointmentByDoctor(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error("Error in appointmentByDoctor controller:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}



