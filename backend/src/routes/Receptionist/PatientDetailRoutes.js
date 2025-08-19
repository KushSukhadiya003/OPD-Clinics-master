const express = require('express');
const router = express.Router();
const { upload, uploadIdCard, excelUpload } = require('../../middleware/upload');
const ReceptionistController = require('../../controllers/Receptionist/PatientDetailController');

router.post('/registerPatient', upload.single('photo'), ReceptionistController.registerPatient);

router.get('/webhook', ReceptionistController.verifyWebhook);

router.post('/webhook', ReceptionistController.receiveLead);

router.put('/upadtePatient', upload.single('photo'), ReceptionistController.upadtePatient);

router.post('/deletePatient', ReceptionistController.deletePatient);

router.post('/verifyotp', ReceptionistController.verifyOtp);

router.get('/getAllPatient', ReceptionistController.getAllPatient);

router.get('/getAllPatientExport', ReceptionistController.getAllPatientExport);

router.get('/getAllPatientForDropDown', ReceptionistController.getAllPatientForDropDown);

router.put('/updateChecked/:patientId', ReceptionistController.updateCheck);

router.get('/getPatientById/:patientId', ReceptionistController.getPatientById);

router.get('/searchPatient', ReceptionistController.searchPatient);

router.get('/searchPatientExport',ReceptionistController.searchPatientExport);

router.get('/searchPatientForDropDown', ReceptionistController.searchPatientForDropDown);

router.post('/getPatientByBarcode', ReceptionistController.getPatientByBarcode);

router.get('/getPatientAllData/:id', ReceptionistController.getPatientAllData);

router.get('/dateWiseFollowupDate', ReceptionistController.dateWiseFollowupDate);

router.get('/getAllFollowupDate', ReceptionistController.getAllFollowupDate)

router.get('/getcallLogHistory/:id', ReceptionistController.getcallLogHistory);

router.post('/dateWisePatients', ReceptionistController.dateWisePatients);

router.post('/dateWisePatientsExport', ReceptionistController.dateWisePatientsExports);

router.post('/convertPatient/:id', ReceptionistController.convertLeadToPatient);

//======== Get different data from patient id ================

// ========== Appointment API ==========
router.get('/getPatientAppointments/:patientId', ReceptionistController.getPatientAppointments);

// ========== Feedback API ==========
router.get('/getPatientFeedback/:patientId', ReceptionistController.getPatientFeedback);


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
  }, ReceptionistController.selfRegistration);

router.post('/uploadBulkPatientData', excelUpload.single('bulkUploadFile'), ReceptionistController.uploadBulkPatientData)

module.exports = router;
