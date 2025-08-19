const ParameterService = require('../../services/master/master.parameter.services');

// =========== Add Parameter ===========
exports.addParameter = async (req, res) => {
  const { title, unit } = req.body;

  try {
    const result = await ParameterService.addParameter({ title, unit });
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Parameters ===========
exports.getAllParameters = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await ParameterService.getAllParameters(page, limit, search);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Parameters For Dropdown ===========
exports.dropDownGetAllParameters = async (req, res) => {
  try {
    const result = await ParameterService.dropDownGetAllParameters();
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Parameter By Id ===========
exports.getParameterById = async (req, res) => {
  try {
    const parameterId = req.params.id;
    const result = await ParameterService.getParameterById(parameterId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Parameter ===========
exports.updateParameter = async (req, res) => {
  const parameterId = req.params.id;
  const { title, unit } = req.body;

  try {
    const result = await ParameterService.updateParameter({ title, unit }, parameterId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Parameter ===========
exports.deleteParameter = async (req, res) => {
  const parameterId = req.params.id;

  try {
    const result = await ParameterService.deleteParameter(parameterId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
