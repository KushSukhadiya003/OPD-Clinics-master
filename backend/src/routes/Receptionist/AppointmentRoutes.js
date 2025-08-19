const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddelware');

const AppointmentController = require('../../controllers/Receptionist/AppointmentController');

router.post('/addAppointment', AppointmentController.addAppointment);

router.put('/updateAppointment/:appointmentId', AppointmentController.updateAppointment);

router.post('/appointmentByDoctors', AppointmentController.appointmentByDoctors);

router.get('/getAppointmentByDoctors/:patientId', AppointmentController.getAppointmentByDoctors);

router.post('/doctorAppointmentUpdate', AppointmentController.doctorAppointmentUpdate);

router.post('/deleteAppointment/:appointmentId', AppointmentController.deleteAppointment);

router.post('/verifyDeleteotp',AppointmentController.verifyOtp);

router.put('/confirmAppointment/:appointmentId', AppointmentController.confirmAppointment);

router.get('/getAllAppointments',AppointmentController.getAllappointments);

router.get('/getAllAppointment',AppointmentController.getAllappointment);

router.get('/getAppointmentById/:appointmentId',AppointmentController.getAppointmentById);

// router.get('/getAppointmentByPatientId/:id', AppointmentController.getAppointmentByPatientId);

router.post('/countappointments',AppointmentController.countAppointmnets);

router.get('/countAllAppointments',AppointmentController.countAllAppointments);

router.get('/searchAppointmentWithoutDate',AppointmentController.searchAppointmentWithoutDate);

router.get('/genrateSlip/:id', AppointmentController.genrateSlip)

router.get('/datewiseSearch',AppointmentController.datewiseSearch);

router.get('/searchAppointment', AppointmentController.searchAppointment);

router.get('/doctorWiseAppointment',authMiddleware, AppointmentController.doctorWiseAppointment);

router.get('/doctorWiseCounts',authMiddleware, AppointmentController.getDoctorWiseAppointmentCounts);

router.post('/pendingConfirmAppointments',AppointmentController.pendingConfirmAppointments);

router.post('/pendingConfirmAppointmentsExport',AppointmentController.pendingConfirmAppointmentsExport);

router.get('/getAppointmentByPatientId/:id',AppointmentController.getAppointmentByPatientId);

router.get('/doctorWiseAllAppointment',authMiddleware,AppointmentController.doctorWiseAllAppointment);

module.exports = router;
