const express = require('express');
const router = express.Router();
const consultantBillingController = require('../../controllers/Billing/consultant');
const { countAllAppointments } = require('../../controllers/Receptionist/AppointmentController');
const authMiddleware = require('../../middleware/authMiddelware')

// ========== Consultant Billing APIs Routes ==========

router.post('/addConsultantBilling', consultantBillingController.addConsultantBilling);

router.get('/getAllConsultantBillings/:id', consultantBillingController.getAllConsultantBillings);

router.get('/getAllSubmitedConsultantBillings/:id', consultantBillingController.getAllSubmitedConsultantBillings);

router.get('/getAllConsultantBillingsByType/:id', consultantBillingController.getAllConsultantBillingsByType);

router.get('/getConsultantBillingById/:id', consultantBillingController.getConsultantBillingById);

router.put('/updateConsultantBilling', consultantBillingController.updateConsultantBilling);

router.delete('/deleteConsultantBilling/:id', consultantBillingController.deleteConsultantBilling);

router.get('/searchConsultantBilling', consultantBillingController.searchConsultantBilling);

router.put('/updateSeating', consultantBillingController.updateSeating);

router.get('/getVoucherData', consultantBillingController.getVoucherData);

router.get('/getConsultantBillings',consultantBillingController.getConsultantBillings);

router.post('/finalBillSubmit', consultantBillingController.finalBillSubmit);

router.post('/request-delete-otp', consultantBillingController.requestDeleteOtp);

router.post('/delete-billing', consultantBillingController.deleteBillingRecord);

router.post('/dueAmountHistory/:billId', consultantBillingController.dueAmountHistory);

router.delete('/deleteHistoryEntry/:billId', consultantBillingController.deleteHistoryEntry);

// router.put('/updateHistoryEntry/:billId', consultantBillingController.updateHistoryEntry);

router.post('/getPatientdataInBilling/:billId', consultantBillingController.getPatientdataInBilling);

router.get('/searchConsultantBillingWithType/:patientId', consultantBillingController.searchConsultantBillingWithType);

router.post('/getAllConsultantBillingsByBillingId/:id',consultantBillingController.getAllConsultantBillingsByBillingId);

router.post('/printReciptInfo/:id',consultantBillingController.printReciptInfo);

router.get('/getprintReciptInfo/:patientId/:billingId/:appointmentId',authMiddleware,consultantBillingController.getprintReciptInfo);

router.get('/getPackageServicesData/:patientId',consultantBillingController.getPackageServicesData);

router.get('/printVoucherData/:patientId/:voucherId',consultantBillingController.printVoucherData);

router.post('/getPeymentReport',consultantBillingController.getPeymentReport);

// router.post('/getPeymentReportex',consultantBillingController.getPeymentReportex);

router.post('/getPeymentReportExport',consultantBillingController.getPeymentReportExport);

router.get('/fileCreatedOrNot',consultantBillingController.fileCreatedOrNot);

router.get('/fileCreatedOrNotExport',consultantBillingController.fileCreatedOrNotExports);

router.post('/getDueAmountPatientData',consultantBillingController.getDueAmountPatientData);

router.post('/getDueAmountPatientDataExport',consultantBillingController.getDueAmountPatientDataExport);

router.post('/getHistoryDataFromBillNumber',consultantBillingController.getHistoryDataFromBillNumber);

module.exports = router;
