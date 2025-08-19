const InvestigationService = require('../../services/master/master.Investigation.services');

// =========== Add Investigation ===========
exports.addInvestigation = async (req, res) => {
  const { investigation } = req.body;

  try {
    const result = await InvestigationService.addInvestigation(investigation);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Get All Investigations ===========
exports.getAllInvestigations = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await InvestigationService.getAllInvestigations(page, limit, search);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Get Investigation By ID ===========
exports.getInvestigationById = async (req, res) => {
  try {
    const investigationId = req.params.id;
    const result = await InvestigationService.getInvestigationById(investigationId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Update Investigation ===========
exports.updateInvestigation = async (req, res) => {
  const investigationId = req.params.id;

  const { investigation } = req.body;

  try {
    const result = await InvestigationService.updateInvestigation(investigation, investigationId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Delete Investigation ===========
exports.deleteInvestigation = async (req, res) => {
  const investigationId = req.params.id;

  try {
    const result = await InvestigationService.deleteInvestigation(investigationId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== DropDown Get All Investigations ===========
exports.dropDownGetAllInvestigations = async (req, res) => {
  try {
    const result = await InvestigationService.dropDownGetAllInvestigations();
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};
