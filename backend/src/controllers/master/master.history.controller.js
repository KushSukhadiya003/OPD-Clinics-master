const HistoryService = require('../../services/master/master.history.services');

// =========== Add History ===========
exports.addHistory = async (req, res) => {
  const { history } = req.body;

  try {
    const result = await HistoryService.addHistory(history);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Get All Histories ===========
exports.getAllHistories = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await HistoryService.getAllHistories(page, limit, search);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Get History By ID ===========
exports.getHistoryById = async (req, res) => {
  try {
    const historyId = req.params.id;
    const result = await HistoryService.getHistoryById(historyId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Update History ===========
exports.updateHistory = async (req, res) => {
  const historyId = req.params.id;
  const { history } = req.body;

  try {
    const result = await HistoryService.updateHistory(history, historyId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== Delete History ===========
exports.deleteHistory = async (req, res) => {
  const historyId = req.params.id;

  try {
    const result = await HistoryService.deleteHistory(historyId);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

// =========== DropDown Get All Histories ===========
exports.dropDownGetAllHistories = async (req, res) => {
  try {
    const result = await HistoryService.dropDownGetAllHistories();
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
};
