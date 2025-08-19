const appointmentServices = require("../../services/Receptionist/AppointmentService");

//=============== Add Appointment ====================

const jwt = require("jsonwebtoken");

exports.addAppointment = async (req, res) => {
  try {
    // Step 1: Extract token from Authorization header
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>" => extract "<token>"

    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }

    const {
      patientId,
      dateOfAppointment,
      bookingType,
      subReference,
      notification,
      branchAddress,
      doctor,
      remark,
      doctorId,
      issue,
      branch,
    } = req.body;

    const result = await appointmentServices.addAppointment(
      token,
      patientId,
      dateOfAppointment,
      bookingType,
      subReference,
      notification,
      branchAddress,
      doctor,
      remark,
      doctorId,
      issue,
      branch
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

//====================== Update Appointmnet ===========================

exports.updateAppointment = async (req, res) => {
  try {
    const {
      firstName,
      middleName,
      lastName,
      phoneNumber,
      dateOfAppointment,
      issue,
      bookingType,
      branch,
      doctor,
      reference,
      subReference,
      remark,
      doctorEmail,
      branchAddress,
      doctorId,
    } = req.body;
    const appointmentId = req.params.appointmentId;
    const result = await appointmentServices.updateAppointment(
      appointmentId,
      firstName,
      middleName,
      lastName,
      phoneNumber,
      dateOfAppointment,
      issue,
      bookingType,
      branch,
      doctor,
      reference,
      subReference,
      remark,
      doctorEmail,
      branchAddress,
      doctorId
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ===================== Appointment By Doctor ======================

exports.appointmentByDoctors = async (req, res) => {
  try {
    const { appointmentId, newDateOfAppointment } = req.body;
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    console.log("appointmentId", appointmentId)

    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }
    const result = await appointmentServices.appointmentByDoctors(
      appointmentId,
      token,
      newDateOfAppointment
    );

    console.log("result", result)
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ===================== Appointment By Doctor ======================
exports.getAppointmentByDoctors = async (req, res) => {
  try {
    const patientId = req.params.patientId;
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    // Default to page 1 and limit 10 if not provided
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }

    const result = await appointmentServices.getAppointmentByDoctors(
      patientId,
      token,
      page,
      limit
    );
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ================ Doctor Appointment Upadte ======================
exports.doctorAppointmentUpdate = async (req, res) => {
  try {
    const { appointmentId, newDateOfAppointment } = req.body;
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }
    const result = await appointmentServices.doctorAppointmentUpdate(
      appointmentId,
      token,
      newDateOfAppointment
    );
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ===================== Delete Appointmnet otp Send ======================

exports.deleteAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.appointmentId;
    const result = await appointmentServices.deleteAppointment(appointmentId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

//============ Verify otp for delete user ==================
exports.verifyOtp = async (req, res) => {
  const { appointmentId, otp } = req.body;

  try {
    const result = await appointmentServices.verifyOtp(appointmentId, otp);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ================== Conform Appointmnet ==================
exports.confirmAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.appointmentId;
    const result = await appointmentServices.confirmAppointment(appointmentId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Get All Appointment ==========
exports.getAllappointments = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const date = req.query.date;
    const status = req.query.status;
    const issue = req.query.issue;

    const result = await appointmentServices.getAllappointments(
      page,
      limit,
      date,
      status,
      issue
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Get All Appointment Without Date ==========
exports.getAllappointment = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const date = req.query.date;
    const status = req.query.status;
    const issue = req.query.issue;

    const result = await appointmentServices.getAllappointment(
      page,
      limit,
      date,
      status,
      issue
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Get appointment by id ==========
exports.getAppointmentById = async (req, res) => {
  try {
    const appointmentId = req.params.appointmentId;
    const result = await appointmentServices.getAppointmentById(
      appointmentId,
      req
    );
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
  
//======== count appointment confirm,pending and total ===========
exports.countAppointmnets = async (req, res) => {
  try {
    const { date } = req.body;
    const result = await appointmentServices.countAppointments(date);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ======== Count All Appoinment =========
exports.countAllAppointments = async (req, res) => {
  try {
    const result = await appointmentServices.countAllAppointments();
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Search All Patient ==========
exports.searchAppointment = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || "";
    const { startDate, endDate } = req.query;
    const issue = req.query.issue;

    const result = await appointmentServices.searchAppointment(
      page,
      limit,
      searchQuery,
      startDate,
      endDate,
      issue
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Genrate Slip ==========
exports.genrateSlip = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const result = await appointmentServices.genrateSlip(appointmentId);

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

//============ date wise search ===================
exports.datewiseSearch = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const date = req.query.date;
    const searchQuery = req.query.search || "";
    const issue = req.query.issue || "";

    const result = await appointmentServices.datewiseSearch(
      page,
      limit,
      date,
      searchQuery,
      issue
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

exports.searchAppointmentWithoutDate = async (req, res) => {
  try {
    const { page, limit, searchQuery, issue } = req.query;
    console.log("issue", issue);

    // Call the service function to search for appointments
    const result = await appointmentServices.searchAppointmentWithoutDate(
      page,
      limit,
      searchQuery,
      issue
    );

    // Send the response based on the result from the service function
    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      status: 500,
    });
  }
};

// ========== Docter wise appointments ==========
exports.doctorWiseAppointment = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const date = req.query.date;
    const { issue, search } = req.query;
    const doctorId = req.user;
    console.log("doctorId", doctorId);

    const result = await appointmentServices.doctorWiseAppointment(
      page,
      limit,
      doctorId,
      date,
      issue,
      search
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      status: 500,
    });
  }
};

// ============ Doctor wise appointment counts ===========

exports.getDoctorWiseAppointmentCounts = async (req, res) => {
  try {
    const doctorId = req.user;
    const date = req.query.date;

    const result = await appointmentServices.doctorWiseAppointmentCounts(
      doctorId,
      date
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      status: 500,
    });
  }
};

// exports.dateWiseAppointment = async (req,res) => {
//     try {

//     } catch (error) {
//         console.error('Error:', error);
//         return res.status(500).json({
//             success: false,
//             message: "Internal Server Error",
//             status: 500,
//         });
//     }
// }
// exports.dateWiseAppointment = async (req, res) => {
//     try {
//       const page = parseInt(req.query.page, 10) || 1;
//       const limit = parseInt(req.query.limit, 10) || 10;
//       const searchQuery = req.query.search || '';
//       const { startDate, endDate } = req.query;

//       const result = await ReceptionistService.searchPatient(page, limit, searchQuery, startDate, endDate);

//       return res.status(result.status).json(result);

//     } catch (error) {
//       console.error(error);
//       return res.status(500).json({
//         message: "Internal Server Error",
//         success: false,
//       });
//     }
//   };

exports.pendingConfirmAppointments = async (req, res) => {
  try {
    const searchQuery = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { dateOfAppointment, startDate, endDate, status } = req.body;

    const result = await appointmentServices.pendingConfirmAppointments(
      dateOfAppointment,
      startDate,
      endDate,
      status,
      searchQuery,
      page,
      limit
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========= pendingConfirmAppointments Export ============
exports.pendingConfirmAppointmentsExport = async (req, res) => {
  try {
    const searchQuery = req.query.search || "";

    const { dateOfAppointment, startDate, endDate, status } = req.body;

    const result = await appointmentServices.pendingConfirmAppointmentsExport(
      dateOfAppointment,
      startDate,
      endDate,
      status,
      searchQuery
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

exports.getAppointmentByPatientId = async (req, res) => {
  try {
    const patientId = req.params.id;
    const { page, limit } = req.query;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const result = await appointmentServices.getAppointmentByPatientId(
      patientId,
      pageNum,
      limitNum
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Docter wise appointments ==========
exports.doctorWiseAllAppointment = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const date = req.query.date;
    const searchValue = req.query.searchValue; // Get searchValue from query params
    const doctorId = req.user;
    const { issue } = req.query;
    console.log("doctorId", doctorId);

    const result = await appointmentServices.doctorWiseAllAppointment(
      page,
      limit,
      doctorId,
      date,
      searchValue,
      issue
    );

    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      status: 500,
    });
  }
};
