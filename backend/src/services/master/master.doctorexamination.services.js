const doctorExaminationModel = require('../../models/master/master.doctorexamination.model');

// ========== Add Doctor Examination ==========
async function addDoctorExamination(doctorExamination) {
    try {
        const existingDoctorExamination = await doctorExaminationModel.findOne({ doctorExamination });

        if (existingDoctorExamination) {
            return {
                success: false,
                message: "DOCTOR EXAMINATION ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newDoctorExamination = new doctorExaminationModel({
            doctorExamination
        });

        await newDoctorExamination.save();

        return {
            success: true,
            message: "DOCTOR EXAMINATION REGISTERED SUCCESSFULLY",
            DoctorExamination: newDoctorExamination,
            status: 201,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get All Doctor Examinations ==========
async function getAllDoctorExaminations(page, limit, search) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Create search filter
        const searchFilter = search
            ? { doctorExamination: { $regex: search, $options: 'i' } }
            : {};

        // Get total count with search filter
        const total = await doctorExaminationModel.countDocuments(searchFilter);

        // Get paginated results
        const doctorExaminations = await doctorExaminationModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (!doctorExaminations || doctorExaminations.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            DoctorExaminations: doctorExaminations,
            status: 200,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ======= Get All Doctor Examinations For DropDown =======
async function dropDownGetAllDoctorExaminations() {
    try {
        const doctorExaminations = await doctorExaminationModel.find();

        if (!doctorExaminations || doctorExaminations.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            DoctorExaminations: doctorExaminations,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get Doctor Examination By Id ==========
async function getDoctorExaminationById(doctorExaminationId) {
    try {
        const existingDoctorExamination = await doctorExaminationModel.findById(doctorExaminationId);

        if (!existingDoctorExamination) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA FETCHED SUCCESSFULLY",
            DoctorExamination: existingDoctorExamination,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Update Doctor Examination ==========
async function updateDoctorExamination(doctorExamination, doctorExaminationId) {
    try {
        const existingDoctorExamination = await doctorExaminationModel.findById(doctorExaminationId);

        if (!existingDoctorExamination) {
            return {
                success: false,
                message: "DOCTOR EXAMINATION NOT REGISTERED!",
                status: 404,
            };
        }

        const updatedDoctorExamination = await doctorExaminationModel.findByIdAndUpdate(
            doctorExaminationId,
            { $set: { doctorExamination } },
            { new: true }
        );

        return {
            success: true,
            message: "DOCTOR EXAMINATION UPDATED SUCCESSFULLY",
            DoctorExamination: updatedDoctorExamination,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Delete Doctor Examination ==========
async function deleteDoctorExamination(doctorExaminationId) {
    try {
        const existingDoctorExamination = await doctorExaminationModel.findById(doctorExaminationId);

        if (!existingDoctorExamination) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await doctorExaminationModel.findByIdAndDelete(doctorExaminationId);

        return {
            success: true,
            message: "DATA DELETED SUCCESSFULLY",
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

module.exports = {
    addDoctorExamination,
    getAllDoctorExaminations,
    getDoctorExaminationById,
    updateDoctorExamination,
    deleteDoctorExamination,
    dropDownGetAllDoctorExaminations,
};