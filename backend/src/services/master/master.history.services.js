const historyModel = require('../../models/master/master.history.model');

// ========== Add History ==========
async function addHistory(history) {
  try {
    const exists = await historyModel.findOne({ history });
    if (exists) {
      return { success: false, message: "HISTORY ALREADY EXISTS!", status: 409 };
    }

    const newHistory = new historyModel({ history });
    await newHistory.save();

    return {
      success: true,
      message: "HISTORY ADDED SUCCESSFULLY",
      History: newHistory,
      status: 201,
    };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Get All Histories ==========
async function getAllHistories(page, limit, search) {
  try {
    page = Math.max(parseInt(page, 10), 1);
    limit = Math.max(parseInt(limit, 10), 1);
    const skip = (page - 1) * limit;

    const filter = search ? { history: { $regex: search, $options: 'i' } } : {};
    const total = await historyModel.countDocuments(filter);
    const histories = await historyModel.find(filter).skip(skip).limit(limit);

    if (!histories.length) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }

    return {
      success: true,
      message: "DATA FETCHED SUCCESSFULLY",
      Histories: histories,
      status: 200,
      totalCount: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Get History By ID ==========
async function getHistoryById(id) {
  try {
    const history = await historyModel.findById(id);
    if (!history) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }
    return { success: true, message: "DATA FETCHED SUCCESSFULLY", History: history, status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Update History ==========
async function updateHistory(history, historyId) {
  try {
    const exists = await historyModel.findById(historyId);
    if (!exists) {
      return { success: false, message: "HISTORY NOT FOUND!", status: 404 };
    }

    const updated = await historyModel.findByIdAndUpdate(
      historyId,
      { $set: { history } },
      { new: true }
    );

    return {
      success: true,
      message: "HISTORY UPDATED SUCCESSFULLY",
      History: updated,
      status: 200,
    };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Delete History ==========
async function deleteHistory(historyId) {
  try {
    const exists = await historyModel.findById(historyId);
    if (!exists) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }

    await historyModel.findByIdAndDelete(historyId);
    return { success: true, message: "DATA DELETED SUCCESSFULLY", status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== DropDown Get All ==========
async function dropDownGetAllHistories() {
  try {
    const histories = await historyModel.find();
    if (!histories.length) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }
    return { success: true, message: "DATA FETCHED SUCCESSFULLY", Histories: histories, status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

module.exports = {
  addHistory,
  getAllHistories,
  getHistoryById,
  updateHistory,
  deleteHistory,
  dropDownGetAllHistories,
};
