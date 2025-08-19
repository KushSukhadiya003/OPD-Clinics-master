const ProblemService = require('../../services/master/master.problem.services');

// =========== Add Problem ===========
exports.addProblem = async (req, res) => {

  const { problem } = req.body;

  try {
    const result = await ProblemService.addProblem(problem);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Problem ===========
exports.getAllProblem = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await ProblemService.getAllProblem(page, limit);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ======= Get All Problem For DropDown =======
exports.dropDownGetAllProblem = async (req, res) => {
  try {
    const result = await ProblemService.dropDownGetAllProblem();

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Problem By Id ===========
exports.getProblemById = async (req, res) => {
  try {
    const problemId = req.params.id
    const result = await ProblemService.getProblemById(problemId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Problem ===========
exports.updateProblem = async (req, res) => {

  const { problem, problemId } = req.body;

  try {
    const result = await ProblemService.updateProblem(problem, problemId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Problem ===========
exports.deleteProblem = async (req, res) => {

  const problemId = req.params.id

  try {
    const result = await ProblemService.deleteProblem(problemId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Problem ===========
exports.searchProblem = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';

    const result = await ProblemService.searchProblem(page, limit, searchQuery);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Problem For DropDown ===========

exports.searchProblemForDropdown = async (req, res) => {
  try {
    const searchQuery = req.query.search || '';

    const result = await ProblemService.searchProblemForDropdown(searchQuery);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};