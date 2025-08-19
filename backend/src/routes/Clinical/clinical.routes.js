const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddelware');

const feedbackController = require('../../controllers/Clinical/feedbackController');
const treatmentController = require('../../controllers/Clinical/TreatmentController');
const treatmentInfoController = require('../../controllers/Clinical/treatmentInfoController')
const peremetersController = require('../../controllers/Clinical/parametersController');
const futureSuggestionController = require('../../controllers/Clinical/futureSuggestionController');
const doctorRemarkController = require('../../controllers/Clinical/doctorRemarkController');
const patientDiagnosisController = require('../../controllers/Clinical/diagnosisController');
const patientMedicinController = require('../../controllers/Clinical/medicinController');
const appointmentBookedByDoctorController = require('../../controllers/Clinical/appointmentbydoctorController');
const patinetComplaintController = require('../../controllers/Clinical/complaintController');
const doctorExaminationController = require('../../controllers/Clinical/doctorExaminationController');
const followUpController = require('../../controllers/Clinical/followupController');
const historyController = require('../../controllers/Clinical/historyController');
const investigationController = require('../../controllers/Clinical/investigationcontroller');
const adviceController = require('../../controllers/Clinical/advicecontroller');

// ========== complaint ========== 

router.post('/addComplaint', authMiddleware, patinetComplaintController.createPatientComplaint);

router.get('/viewComplaint/:complaintId', patinetComplaintController.getPatientComplaintById);

router.get('/getAllComplaints/:patientId', patinetComplaintController.getAllPatientComplaints);

router.delete('/deleteComplaint/:complaintId', patinetComplaintController.deletePatientComplaint);

router.put('/updateComplaint/:complaintId', authMiddleware, patinetComplaintController.updatePatientComplaint);

// ========== examination ==========

router.post('/addExamination', authMiddleware, doctorExaminationController.createDoctorExamination);

router.get('/viewExamination/:examinationId', doctorExaminationController.getDoctorExaminationById);

router.get('/getAllExaminations/:patientId', doctorExaminationController.getAllDoctorExaminations);

router.delete('/deleteExamination/:examinationId', doctorExaminationController.deleteDoctorExamination);

router.put('/updateExamination/:examinationId', authMiddleware, doctorExaminationController.updateDoctorExamination);

// ========== followup ==========

router.post('/addFollowUp', authMiddleware, followUpController.createFollowUp);

router.get('/viewFollowUp/:followUpId', followUpController.getFollowUpById);

router.get('/getAllFollowUp/:patientId', followUpController.getAllFollowUps);

router.put('/updateFollowUp/:followUpId',authMiddleware, followUpController.updateFollowUp);

router.delete('/deleteFollowUp/:followUpId', followUpController.deleteFollowUp);

// ========== history ==========

router.post('/addHistory', authMiddleware, historyController.createHistory);

router.get('/viewHistory/:historyId', historyController.getHistoryById);

router.get('/getAllHistory/:patientId', historyController.getAllHistories);

router.put('/updateHistory/:historyId',authMiddleware, historyController.updateHistory);

router.delete('/deleteHistory/:historyId', historyController.deleteHistory);

// ========== investigation ==========

router.post('/addInvestigation', authMiddleware, investigationController.createInvestigation);

router.get('/viewInvestigation/:investigationId', investigationController.getInvestigationById);

router.get('/getAllInvestigation/:patientId', investigationController.getAllInvestigations);

router.put('/updateInvestigation/:investigationId',authMiddleware, investigationController.updateInvestigation);

router.delete('/deleteInvestigation/:investigationId', investigationController.deleteInvestigation);


// ========== Advice Apis Routes ==========

router.post('/addAdvice', authMiddleware, adviceController.createAdvice);

router.get('/viewAdvice/:adviceId', adviceController.getAdviceById);

router.get('/getAllAdvice/:patientId', adviceController.getAllAdvice);

router.put('/updateAdvice/:adviceId',authMiddleware, adviceController.updateAdvice);

router.delete('/deleteAdvice/:adviceId', adviceController.deleteAdvice);
    
// ========== Feedback Apis Routes ==========

router.post('/addfeedBack', authMiddleware, feedbackController.addFeedback);

router.get('/viewFeedback/:feedbackId', feedbackController.viewFeedback);

router.get('/viewAllFeedback/:patientId', feedbackController.viewAllFeedback);

router.delete('/deleteFeedback/:feedbackId', feedbackController.deleteFeedback);

router.put('/updateFeedback/:feedbackId', authMiddleware, feedbackController.updateFeedback);

// ========== Treatment Apis Routes ==========

router.post('/addTreatment', authMiddleware, treatmentController.addTreatment);

router.get('/viewTreatment/:treatmentId', treatmentController.viewTreatment);

router.get('/viewAllTreatment/:patientId', treatmentController.viewAllTreatment);

router.delete('/deleteTreatment/:treatmentId', treatmentController.deleteTreatment);

router.put('/updateTreatment/:treatmentId', authMiddleware, treatmentController.updateTreatment);

// ========== Treatment Info Apis Routes ==========

router.post('/addTreatmentInfo', authMiddleware, treatmentInfoController.addTreatmentInfo);

router.get('/viewTreatmentInfo/:treatmentInfoId', treatmentInfoController.viewTreatmentInfo);

router.get('/viewAllTreatmentInfo/:patientId', treatmentInfoController.viewAllTreatmentInfo);

router.delete('/deleteTreatmentInfo/:treatmentInfoId', treatmentInfoController.deleteTreatmentInfo);

router.put('/updateTreatmentInfo/:treatmentInfoId', authMiddleware, treatmentInfoController.updateTreatmentInfo);

router.get('/searchByDoctor', treatmentInfoController.searchByDoctor);

// ========== Perameters Apis Routes ==========

router.post('/createParameter', authMiddleware, peremetersController.createParameter);

router.get('/getParameterById/:parameterId', peremetersController.getParameterById);

router.get('/getAllParameters/:patientId', peremetersController.getAllParameters);

router.delete('/deleteParameter/:parameterId', peremetersController.deleteParameter);

router.put('/updateParameter/:parameterId', authMiddleware, peremetersController.updateParameter);

// ========== Future suggestion Apis Routes ==========

router.post('/createFutureSuggestion', authMiddleware, futureSuggestionController.createFutureSuggestion);

router.get('/getFutureSuggestionById/:suggestionId', futureSuggestionController.getFutureSuggestionById);

router.get('/getAllFutureSuggestions/:patientId', futureSuggestionController.getAllFutureSuggestions);

router.put('/updateFutureSuggestion/:suggestionId', authMiddleware, futureSuggestionController.updateFutureSuggestion);

router.delete('/deleteFutureSuggestion/:suggestionId', futureSuggestionController.deleteFutureSuggestion);

// ========== Doctor Remark Apis Routes ===========

router.post('/createDoctorRemark', authMiddleware, doctorRemarkController.createDoctorRemark);

router.get('/getDoctorRemarkById/:remarkId', doctorRemarkController.getDoctorRemarkById);

router.get('/getAllDoctorRemarks/:patientId', doctorRemarkController.getAllDoctorRemarks);

router.put('/updateDoctorRemark/:remarkId', authMiddleware, doctorRemarkController.updateDoctorRemark);

router.delete('/deleteDoctorRemark/:remarkId', doctorRemarkController.deleteDoctorRemark);

// ======== Patient Diagnosis Apis Routes ==========

router.post('/createPatientDiagnosis', authMiddleware, patientDiagnosisController.createPatientDiagnosis);

router.get('/getPatientDiagnosisById/:diagnosisId', patientDiagnosisController.getPatientDiagnosisById);

router.get('/getAllPatientDiagnoses/:patientId', patientDiagnosisController.getAllPatientDiagnoses);

router.put('/updatePatientDiagnosis/:diagnosisId', authMiddleware, patientDiagnosisController.updatePatientDiagnosis);

router.delete('/deletePatientDiagnosis/:diagnosisId', patientDiagnosisController.deletePatientDiagnosis);

// ========== Patient Medication Apis Routes ==========

router.post('/addPatientMedicines', authMiddleware, patientMedicinController.addPatientMedicines);

router.get('/viewPatientMedicines/:patientMedicinId', patientMedicinController.viewPatientMedicines);

router.put('/updatePatientMedicine/:patientMedicinId', authMiddleware, patientMedicinController.updatePatientMedicine);

router.post('/deletePatientMedicines/:patientMedicinId', patientMedicinController.deletePatientMedicines);

router.post('/printMedicin/:patientId', patientMedicinController.printMedicin);

router.get('/getGroupedMedicineByDate/:id', patientMedicinController.getGroupedMedicineData);

// ============= Appointments By Doctor =============

router.get('/appointmentByDoctor/:patientId', appointmentBookedByDoctorController.appointmentByDoctor)

module.exports = router;



