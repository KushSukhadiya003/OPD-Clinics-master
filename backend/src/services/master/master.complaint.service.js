const complaintModel = require('../../models/master/master.complaint.model');

async function addComplaint(complaint) {
    try {
        const existing = await complaintModel.findOne({ complaint });
        if (existing) {
            return { success: false, message: "COMPLAINT ALREADY REGISTERED!", status: 409 };
        }

        const newComplaint = new complaintModel({ complaint });
        await newComplaint.save();

        return { success: true, message: "COMPLAINT REGISTERED SUCCESSFULLY", Complaint: newComplaint, status: 201 };
    } catch (error) {
        console.error('Error:', error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function getAllComplaints(page, limit, search) {
    try {
        page = Math.max(parseInt(page), 1);
        limit = Math.max(parseInt(limit), 1);
        const skip = (page - 1) * limit;

        const searchFilter = search ? { complaint: { $regex: search, $options: 'i' } } : {};

        const total = await complaintModel.countDocuments(searchFilter);
        const data = await complaintModel.find(searchFilter).skip(skip).limit(limit);

        if (!data.length) {
            return { success: false, message: "NO DATA FOUND!", status: 404 };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            Complaints: data,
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

async function getComplaintById(id) {
    try {
        const data = await complaintModel.findById(id);
        if (!data) {
            return { success: false, message: "NO DATA FOUND!", status: 404 };
        }
        return { success: true, message: "DATA FETCHED SUCCESSFULLY", Complaint: data, status: 200 };
    } catch (error) {
        console.error('Error:', error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function updateComplaint(complaint, complaintId) {
    try {
        const existing = await complaintModel.findById(complaintId);
        if (!existing) {
            return { success: false, message: "COMPLAINT NOT FOUND!", status: 404 };
        }

        const updated = await complaintModel.findByIdAndUpdate(complaintId, { $set: { complaint } }, { new: true });
        return { success: true, message: "COMPLAINT UPDATED SUCCESSFULLY", Complaint: updated, status: 200 };
    } catch (error) {
        console.error('Error:', error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function deleteComplaint(id) {
    try {
        const existing = await complaintModel.findById(id);
        if (!existing) {
            return { success: false, message: "NO DATA FOUND!", status: 404 };
        }

        await complaintModel.findByIdAndDelete(id);
        return { success: true, message: "DATA DELETED SUCCESSFULLY", status: 200 };
    } catch (error) {
        console.error('Error:', error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function dropDownGetAllComplaints() {
    try {
        const data = await complaintModel.find();
        if (!data.length) {
            return { success: false, message: "NO DATA FOUND!", status: 404 };
        }
        return { success: true, message: "DATA FETCHED SUCCESSFULLY", Complaints: data, status: 200 };
    } catch (error) {
        console.error('Error:', error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

module.exports = {
    addComplaint,
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
    dropDownGetAllComplaints,
};
