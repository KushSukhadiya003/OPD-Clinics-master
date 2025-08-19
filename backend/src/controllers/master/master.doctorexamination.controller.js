const DoctorExaminationService = require('../../services/master/master.doctorexamination.services');

// =========== Add Doctor Examination ===========
exports.addDoctorExamination = async (req, res) => {
  const { doctorExamination } = req.body;

  try {
    const result = await DoctorExaminationService.addDoctorExamination(doctorExamination);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Doctor Examinations ===========
exports.getAllDoctorExaminations = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await DoctorExaminationService.getAllDoctorExaminations(page, limit,search);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ======= Get All Doctor Examinations For DropDown =======
exports.dropDownGetAllDoctorExaminations = async (req, res) => {
  try {
    const result = await DoctorExaminationService.dropDownGetAllDoctorExaminations();

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Doctor Examination By Id ===========
exports.getDoctorExaminationById = async (req, res) => {
  try {
    const doctorExaminationId = req.params.id;
    const result = await DoctorExaminationService.getDoctorExaminationById(doctorExaminationId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Doctor Examination ===========
exports.updateDoctorExamination = async (req, res) => {
  const doctorExaminationId = req.params.id;

  const { doctorExamination } = req.body;

  try {
    const result = await DoctorExaminationService.updateDoctorExamination(doctorExamination, doctorExaminationId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Doctor Examination ===========
exports.deleteDoctorExamination = async (req, res) => {
  const doctorExaminationId = req.params.id;

  try {
    const result = await DoctorExaminationService.deleteDoctorExamination(doctorExaminationId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
