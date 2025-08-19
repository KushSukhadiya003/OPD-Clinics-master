const BranchService = require('../../services/master/master.branch.services');

// =========== Add Branch ===========
exports.addBranch = async (req, res) => {
  const { branchName, branchLocation } = req.body;

  try {
    const result = await BranchService.addBranch(branchName, branchLocation);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Branches ===========
exports.getAllBranches = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await BranchService.getAllBranches(page, limit);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Branches For DropDown ===========
exports.dropDownGetAllBranches = async (req, res) => {
  try {
    const result = await BranchService.dropDownGetAllBranches();
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Branch By Id ===========
exports.getBranchById = async (req, res) => {
  try {
    const branchId = req.params.id;
    const result = await BranchService.getBranchById(branchId);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Branch ===========
exports.updateBranch = async (req, res) => {
  const { branchId, branchName, branchLocation } = req.body;

  try {
    const result = await BranchService.updateBranch(branchId, branchName, branchLocation);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Branch ===========
exports.deleteBranch = async (req, res) => {
  const branchId = req.params.id;

  try {
    const result = await BranchService.deleteBranch(branchId);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Branch ===========
exports.searchBranch = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';

    const result = await BranchService.searchBranch(page, limit, searchQuery);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Search Branch For DropDown ===========

exports.searchBranchForDropDown = async (req, res) => {
  try {

    const searchQuery = req.query.search || '';

    const result = await BranchService.searchBranchForDropDown(searchQuery);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
