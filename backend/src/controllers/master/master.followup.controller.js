const FollowupService = require('../../services/master/master.followup.services');

// =========== Add Followup ===========
exports.addFollowup = async (req, res) => {
  const { followup } = req.body;

  try {
    const result = await FollowupService.addFollowup(followup);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Followups ===========
exports.getAllFollowups = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await FollowupService.getAllFollowups(page, limit, search);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ======= Get All Followups For DropDown =======
exports.dropDownGetAllFollowups = async (req, res) => {
  try {
    const result = await FollowupService.dropDownGetAllFollowups();
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Followup By Id ===========
exports.getFollowupById = async (req, res) => {
  try {
    const followupId = req.params.id;
    const result = await FollowupService.getFollowupById(followupId);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Update Followup ===========
exports.updateFollowup = async (req, res) => {
  const followupId = req.params.id;

  const { followup } = req.body;

  try {
    const result = await FollowupService.updateFollowup(followup, followupId);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Delete Followup ===========
exports.deleteFollowup = async (req, res) => {
  const followupId = req.params.id;

  try {
    const result = await FollowupService.deleteFollowup(followupId);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
