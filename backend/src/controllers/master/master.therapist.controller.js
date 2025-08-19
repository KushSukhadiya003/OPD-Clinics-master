const therapistService = require('../../services/master/master.therapist.services');

// ========== Add Therapist ==========
exports.addTherapist = async (req, res) => {

  const { therapist, descraption } = req.body;

  try {
    const result = await therapistService.addTherapist(therapist, descraption);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Get All Therapist ==========
exports.getAllTherapist = async (req, res) => {
  try {
    // const page = parseInt(req.query.page, 10) || 1;
    // const limit = parseInt(req.query.limit, 10) || 10;
    const result = await therapistService.getAllTherapist();

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Get Therapist By Id ==========
exports.getTherapistById = async (req, res) => {
  try {
    const therapistId = req.params.id
    const result = await therapistService.getTherapistById(therapistId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Update Therapist ==========
exports.updateTherapist = async (req, res) => {

  const { therapist, descraption, therapistId } = req.body;

  try {
    const result = await therapistService.updateTherapist(therapist, descraption, therapistId);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Delete Therapist ==========
exports.deleteTherapist = async (req, res) => {

  const therapistId = req.params.id

  try {
    const result = await therapistService.deleteTherapist(therapistId);

    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// ========== Search Therapist ==========
exports.searchTherapist = async (req, res) => {
  try {
    // const page = parseInt(req.query.page, 10) || 1;
    // const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';

    const result = await therapistService.searchTherapist(searchQuery);

    return res.status(result.status).json(result);

  } catch (error) {

    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};