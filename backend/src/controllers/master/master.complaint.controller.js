const ComplaintService = require('../../services/master/master.complaint.service');

exports.addComplaint = async (req, res) => {
  try {
    const { complaint } = req.body;
    const result = await ComplaintService.addComplaint(complaint);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

exports.getAllComplaints = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await ComplaintService.getAllComplaints(page, limit, search);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

exports.getComplaintById = async (req, res) => {
  try {
    const complaintId = req.params.id;
    const result = await ComplaintService.getComplaintById(complaintId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

exports.updateComplaint = async (req, res) => {
  try {
    const complaintId = req.params.id;
    const { complaint } = req.body;
    const result = await ComplaintService.updateComplaint(complaint, complaintId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const complaintId = req.params.id;
    const result = await ComplaintService.deleteComplaint(complaintId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

exports.dropDownGetAllComplaints = async (req, res) => {
  try {
    const result = await ComplaintService.dropDownGetAllComplaints();
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};
