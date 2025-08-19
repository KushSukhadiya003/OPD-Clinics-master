const express = require('express');
const router = express.Router();
const { upload, uploadIdCard, excelUpload } = require('../../middleware/upload');
const PatientController = require('../../controllers/Receptionist/patientController');

router.post('/registerPatient', upload.single('photo'), PatientController.registerPatient);

router.get('/webhook', PatientController.verifyWebhook);

router.post('/webhook', PatientController.receiveLead);

router.put('/upadtePatient', upload.single('photo'), PatientController.upadtePatient);

router.post('/deletePatient', PatientController.deletePatient);

router.post('/verifyotp', PatientController.verifyOtp);

router.get('/getAllPatient', PatientController.getAllPatient);

router.get('/getAllPatientExport', PatientController.getAllPatientExport);

router.get('/getAllPatientForDropDown', PatientController.getAllPatientForDropDown);

router.put('/updateChecked/:patientId', PatientController.updateCheck);

router.get('/getPatientById/:patientId', PatientController.getPatientById);

router.get('/searchPatient', PatientController.searchPatient);

router.get('/searchPatientExport', PatientController.searchPatientExport);

router.get('/searchPatientForDropDown', PatientController.searchPatientForDropDown);

router.post('/getPatientByBarcode', PatientController.getPatientByBarcode);

router.get('/getPatientAllData/:id', PatientController.getPatientAllData);

router.get('/dateWiseFollowupDate', PatientController.dateWiseFollowupDate);

router.get('/getAllFollowupDate', PatientController.getAllFollowupDate)

router.get('/getcallLogHistory/:id', PatientController.getcallLogHistory);

router.post('/dateWisePatients', PatientController.dateWisePatients);

router.post('/dateWisePatientsExport', PatientController.dateWisePatientsExports);

router.get('/getClinicalById/:patientId', PatientController.getClinicalById);

router.get('/genrateSlip/:id', PatientController.genrateSlip);

router.get('/dummyAppointment/:id', PatientController.dummyAppointment);

//======== Get different data from patient id ================

// ========== Appointment API ==========
router.get('/getPatientAppointments/:patientId', PatientController.getPatientAppointments);

// ========== Feedback API ==========
router.get('/getPatientFeedback/:patientId', PatientController.getPatientFeedback);


router.post('/selfRegistration', (req, res, next) => {
    uploadIdCard.single('studentDetails[idCardImage]')(req, res, (err) => {

        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message,
            });
        }
        next();
    });
}, PatientController.selfRegistration);

router.post('/uploadBulkPatientData', excelUpload.single('bulkUploadFile'), PatientController.uploadBulkPatientData)

module.exports = router;
