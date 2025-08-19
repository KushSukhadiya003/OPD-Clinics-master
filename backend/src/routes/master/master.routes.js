const express = require('express');
const router = express.Router();
const problemController = require('../../controllers/master/master.problem.controller');
const doctorController = require('../../controllers/master/master.doctor.controller');
const medicalController = require('../../controllers/master/master.medical.controller');
const therapistController = require('../../controllers/master/master.therapist.controller');
const branchController = require('../../controllers/master/master.branch.controller');
const serviceController = require('../../controllers/master/master.service.controller');
const counselorController = require('../../controllers/master/master.counselor.controller');
const packageController = require('../../controllers/master/master.packege.controller');
const diagnosisController = require('../../controllers/master/master.diagnosis.controller')
const dashboardController = require('../../controllers/master/master.dashboard.controller');
const fileChargeController = require('../../controllers/master/fileCharge.controller');
const referralConfigController = require('../../controllers/master/master.referralConfig.controller');
const doctorExaminationController = require('../../controllers/master/master.doctorexamination.controller');
const investigationController = require('../../controllers/master/master.Investigation.controller');
const followUpController = require('../../controllers/master/master.followup.controller');
const historyController = require('../../controllers/master/master.history.controller');
const complaintController = require('../../controllers/master/master.complaint.controller');
const parameterController = require('../../controllers/master/master.parameter.controller');

// ========== doctorExamination Apis Routes ============

router.post('/addDoctorExamination', doctorExaminationController.addDoctorExamination);

router.get('/getAllDoctorExamination', doctorExaminationController.getAllDoctorExaminations);

router.get('/getDoctorExaminationById/:id', doctorExaminationController.getDoctorExaminationById);

router.put('/updateDoctorExamination/:id', doctorExaminationController.updateDoctorExamination);

router.delete('/deleteDoctorExamination/:id', doctorExaminationController.deleteDoctorExamination);

router.get('/dropDownGetAllDoctorExamination', doctorExaminationController.dropDownGetAllDoctorExaminations);

// ========= Investigation Apis Routes ==========

router.post('/addInvestigation', investigationController.addInvestigation);

router.get('/getAllInvestigation', investigationController.getAllInvestigations);

router.get('/getInvestigationById/:id', investigationController.getInvestigationById);

router.put('/updateInvestigation/:id', investigationController.updateInvestigation);

router.delete('/deleteInvestigation/:id', investigationController.deleteInvestigation);

router.get('/dropDownGetAllInvestigation', investigationController.dropDownGetAllInvestigations);


// ======== Followup Apis Routes ===============

router.post('/addFollowup', followUpController.addFollowup);

router.get('/getAllFollowup', followUpController.getAllFollowups);

router.get('/getFollowupById/:id', followUpController.getFollowupById);

router.put('/updateFollowup/:id', followUpController.updateFollowup);

router.delete('/deleteFollowup/:id', followUpController.deleteFollowup);

router.get('/dropDownGetAllFollowup', followUpController.dropDownGetAllFollowups);

// ========== History Apis Routes ==========

router.post('/addHistory', historyController.addHistory);

router.get('/getAllHistory', historyController.getAllHistories);

router.get('/getHistoryById/:id', historyController.getHistoryById);

router.put('/updateHistory/:id', historyController.updateHistory);

router.delete('/deleteHistory/:id', historyController.deleteHistory);

router.get('/dropDownGetAllHistory', historyController.dropDownGetAllHistories);

// ========= Complaint Apis Routes ==========
router.post('/addComplaint', complaintController.addComplaint);

router.get('/getAllComplaints', complaintController.getAllComplaints);

router.get('/dropDownGetAllComplaints', complaintController.dropDownGetAllComplaints);

router.get('/getComplaintById/:id', complaintController.getComplaintById);

router.put('/updateComplaint/:id', complaintController.updateComplaint);

router.delete('/deleteComplaint/:id', complaintController.deleteComplaint);

// ========== Parameter Apis Routes ==========

router.post('/addParameter', parameterController.addParameter);

router.get('/getAllParameter', parameterController.getAllParameters);

router.get('/getParameterById/:id', parameterController.getParameterById);

router.get('/dropDownGetAllParameter', parameterController.dropDownGetAllParameters);

router.put('/updateParameter/:id', parameterController.updateParameter);

router.delete('/deleteParameter/:id', parameterController.deleteParameter);

// ========== Master Apis Routes ==========

router.post('/addProblem', problemController.addProblem);

router.get('/getAllProblem', problemController.getAllProblem);

router.get('/dropDownGetAllProblem', problemController.dropDownGetAllProblem);

router.get('/getProblemById/:id', problemController.getProblemById);

router.put('/updateProblem', problemController.updateProblem);

router.delete('/deleteProblem/:id', problemController.deleteProblem);

router.get('/searchProblem', problemController.searchProblem);

router.get('/searchProblemForDropDown', problemController.searchProblemForDropdown);

// =========== Doctor Apis Routes ============

router.post('/registerDoctor', doctorController.registerDoctor);

router.get('/getAllDoctor', doctorController.getAllDoctor);

router.get('/getAllDoctorForDropDown', doctorController.getAllDoctorRefForDropDown);

router.get('/getAllDoctorDropDown', doctorController.getAllDoctorForDropDown);

router.get('/getDoctorById/:id', doctorController.getDoctorById);

router.put('/updateDoctor', doctorController.updateDoctor);

router.delete('/deleteDoctor/:id', doctorController.deleteDoctor);

router.get('/searchDoctor', doctorController.searchDoctor);

router.get('/searchDoctorForDropDown', doctorController.searchDoctorForDropDown);


// ============ Medical Apis Routes =============

router.post('/registerMedicine', medicalController.registerMedicine);

router.get('/getAllMedicine', medicalController.getAllMedicine);

router.get('/getMedicineById/:id', medicalController.getMedicineById);

router.put('/updateMedicine', medicalController.updateMedicine);

router.delete('/deleteMedicine/:id', medicalController.deleteMedicine);

router.get('/searchMedicine', medicalController.searchMedicine);

router.get('/searchMed', medicalController.searchMedicinewithoutpagination);

router.get('/getAllMedicineWithoutPagination', medicalController.getAllMedicineWithoutPagination);


// ============ Therapist Apis Routes =============

router.post('/addTherapist', therapistController.addTherapist);

router.get('/getAllTherapist', therapistController.getAllTherapist);

router.get('/getTherapistById/:id', therapistController.getTherapistById);

router.put('/updateTherapist', therapistController.updateTherapist);

router.delete('/deleteTherapist/:id', therapistController.deleteTherapist);

router.get('/searchTherapist', therapistController.searchTherapist);

// ========== Branch APIs Routes ==========

router.post('/addBranch', branchController.addBranch);

router.get('/getAllBranches', branchController.getAllBranches);

router.get('/dropDownGetAllBranches', branchController.dropDownGetAllBranches);

router.get('/getBranchById/:id', branchController.getBranchById);

router.put('/updateBranch', branchController.updateBranch);

router.delete('/deleteBranch/:id', branchController.deleteBranch);

router.get('/searchBranch', branchController.searchBranch);

router.get('/searchBranchForDropDown', branchController.searchBranchForDropDown);

// ========== Service APIs Routes ==========

router.post('/addService', serviceController.addService);

router.get('/getAllServices', serviceController.getAllServices);

router.get('/getAllServicesWithoutPagination', serviceController.getAllServicesWithoutPagination);

router.get('/getServiceById/:id', serviceController.getServiceById);

router.put('/updateService', serviceController.updateService);

router.delete('/deleteService/:id', serviceController.deleteService);

router.get('/searchService', serviceController.searchService);

router.get('/searchServiceWithoutPagination', serviceController.searchServiceWithoutPagination);

// ========== Counselor APIs Routes ==========

router.post('/addcounselor', counselorController.addCounselor);

router.get('/getAllCounselors', counselorController.getAllCounselors);

router.get('/getCounselorById/:id', counselorController.getCounselorById);

router.put('/updateCounselor', counselorController.updateCounselor);

router.delete('/deleteCounselor/:id', counselorController.deleteCounselor);

router.get('/searchCounselor', counselorController.searchCounselor);

// ========== Package APIs Routes ==========

router.post('/addPackage', packageController.addPackage);

router.get('/getAllPackage', packageController.getAllPackage);

router.get('/getPackageById/:id', packageController.getPackageById);

router.put('/updatePackage', packageController.updatePackage);

router.delete('/deletePackage/:id', packageController.deletePackage);

router.get('/searchPackage', packageController.searchPackage)

// =========== diagnosis Routes ================
router.post('/addDiagnosis', diagnosisController.addDiagnosis);

router.get('/getAllDiagnosis', diagnosisController.getAllDiagnosis);

router.get('/dropDownGetAllDiagnosis', diagnosisController.dropDownGetAllDiagnosis);

router.get('/getDiagnosisById/:id', diagnosisController.getDiagnosisById);

router.put('/updateDiagnosis', diagnosisController.updateDiagnosis);

router.delete('/deleteDiagnosis/:id', diagnosisController.deleteDiagnosis);

router.get('/searchDiagnosis', diagnosisController.searchDiagnosis);

router.get('/searchDiagnosisWithoutPagination', diagnosisController.searchDiagnosisWithoutPagination);

// ======== Dashboard Route ========

router.post('/DashboardCount', dashboardController.dashboardCounts);

// ======== Dashboard Route ========

router.post('/registerFileCharge', fileChargeController.registerFileCharge);

router.get('/getAllFileCharges', fileChargeController.getAllFileCharges);

router.get('/getFileChargeById/:id', fileChargeController.getFileChargeById);

router.put('/updateFileCharge', fileChargeController.updateFileCharge);

router.delete('/deleteFileCharge/:id', fileChargeController.deleteFileCharge);

router.get('/searchFileCharge', fileChargeController.searchFileCharge);

router.get('/getAllFileChargesForDropDown', fileChargeController.getAllFileChargesForDropDown);

router.get('/searchFileChargeForDropDown', fileChargeController.searchFileChargeForDropDown);

// ========= Refferal Config Routes ===========

router.post('/createRefferralConfig', referralConfigController.createReferral);

router.put('/updateRefferralConfig/:id', referralConfigController.updateReferral);

router.get('/getRefferralConfig', referralConfigController.getReferral);

router.delete('/deleteRefferralConfig/:id', referralConfigController.deleteReferral);

router.get('/getReferralDetail', referralConfigController.getReferralDetail);

module.exports = router;