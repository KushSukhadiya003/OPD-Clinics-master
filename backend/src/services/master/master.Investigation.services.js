const investigationModel = require('../../models/master/master.Investigation.model');

// ========== Add Investigation ==========
async function addInvestigation(investigation) {
  try {
    const exists = await investigationModel.findOne({ investigation });
    if (exists) {
      return { success: false, message: "INVESTIGATION ALREADY EXISTS!", status: 409 };
    }

    const newInvestigation = new investigationModel({ investigation });
    await newInvestigation.save();

    return {
      success: true,
      message: "INVESTIGATION ADDED SUCCESSFULLY",
      Investigation: newInvestigation,
      status: 201,
    };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Get All Investigations ==========
async function getAllInvestigations(page, limit, search) {
  try {
    page = Math.max(parseInt(page, 10), 1);
    limit = Math.max(parseInt(limit, 10), 1);
    const skip = (page - 1) * limit;

    const filter = search ? { investigation: { $regex: search, $options: 'i' } } : {};
    const total = await investigationModel.countDocuments(filter);
    const investigations = await investigationModel.find(filter).skip(skip).limit(limit);

    if (!investigations.length) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }

    return {
      success: true,
      message: "DATA FETCHED SUCCESSFULLY",
      Investigations: investigations,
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

// ========== Get Investigation By ID ==========
async function getInvestigationById(id) {
  try {
    const investigation = await investigationModel.findById(id);
    if (!investigation) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }
    return { success: true, message: "DATA FETCHED SUCCESSFULLY", Investigation: investigation, status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Update Investigation ==========
async function updateInvestigation(investigation, investigationId) {
  try {
    const exists = await investigationModel.findById(investigationId);
    if (!exists) {
      return { success: false, message: "INVESTIGATION NOT FOUND!", status: 404 };
    }

    const updated = await investigationModel.findByIdAndUpdate(
      investigationId,
      { $set: { investigation } },
      { new: true }
    );

    return {
      success: true,
      message: "INVESTIGATION UPDATED SUCCESSFULLY",
      Investigation: updated,
      status: 200,
    };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== Delete Investigation ==========
async function deleteInvestigation(investigationId) {
  try {
    const exists = await investigationModel.findById(investigationId);
    if (!exists) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }

    await investigationModel.findByIdAndDelete(investigationId);
    return { success: true, message: "DATA DELETED SUCCESSFULLY", status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

// ========== DropDown Get All ==========
async function dropDownGetAllInvestigations() {
  try {
    const investigations = await investigationModel.find();
    if (!investigations.length) {
      return { success: false, message: "NO DATA FOUND!", status: 404 };
    }
    return { success: true, message: "DATA FETCHED SUCCESSFULLY", Investigations: investigations, status: 200 };
  } catch (error) {
    console.error('Error:', error);
    return { message: "Internal Server Error", success: false, status: 500 };
  }
}

module.exports = {
  addInvestigation,
  getAllInvestigations,
  getInvestigationById,
  updateInvestigation,
  deleteInvestigation,
  dropDownGetAllInvestigations,
};
