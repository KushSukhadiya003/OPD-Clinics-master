const DiagnosisService = require('../../services/master/master.diagnosis.services');

// =========== Add diagnosis ===========
exports.addDiagnosis = async (req, res) => {

  const { diagnosis } = req.body;

  try {
    const result = await DiagnosisService.addDiagnosis(diagnosis);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Diagnosis ===========
exports.getAllDiagnosis = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await DiagnosisService.getAllDiagnosis(page, limit);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ======= Get All Diagnosis For DropDown =======
exports.dropDownGetAllDiagnosis = async (req, res) => {
  try {
    const result = await DiagnosisService.dropDownGetAllDiagnosis();

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Diagnosis By Id ===========
exports.getDiagnosisById = async (req, res) => {
  try {
    const diagnosisId = req.params.id
    const result = await DiagnosisService.getDiagnosisById(diagnosisId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Diagnosis ===========
exports.updateDiagnosis = async (req, res) => {

  const { diagnosis, diagnosisId } = req.body;

  try {
    const result = await DiagnosisService.updateDiagnosis(diagnosis, diagnosisId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Diagnosis ===========
exports.deleteDiagnosis = async (req, res) => {

  const diagnosisId = req.params.id

  try {
    const result = await DiagnosisService.deleteDiagnosis(diagnosisId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Diagnosis ===========
exports.searchDiagnosis = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';

    const result = await DiagnosisService.searchDiagnosis(page, limit, searchQuery);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Diagnosis WithOut Pagination ===========
exports.searchDiagnosisWithoutPagination = async (req, res) => {
  try {
    const searchQuery = req.query.search || '';

    const result = await DiagnosisService.searchDiagnosisWithoutPagination(searchQuery);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};