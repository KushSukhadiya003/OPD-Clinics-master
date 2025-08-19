const AuthModel = require('../../models/auth/authModel');
const doctorModel = require('../../models/master/master.doctor.model');

// ========== Add Doctor ==========
async function registerDoctor(name, email, mobilenumber, address, city, clinicsName) {
    try {
        const existingDocotor = await doctorModel.findOne({ mobilenumber });

        if (existingDocotor) {
            return {
                success: false,
                message: "DOCTOR ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newDocotr = new doctorModel({
            name,
            email,
            mobilenumber,
            address,
            city,
            clinicsName
        });

        await newDocotr.save();

        return {
            success: true,
            message: "DOCTOR REGISTERED SUCCESSFULLY",
            Problem: newDocotr,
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

// ========== Get All Doctor ==========
async function getAllDoctor(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;

        const total = await doctorModel.countDocuments();

        const existingDoctor = await doctorModel.find();

        if (!existingDoctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const doctor = await doctorModel.find()
            .skip(skip)
            .limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            doctor,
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

// ========== Get All Doctor For reference Drop Down ==========
async function getAllDoctorRefForDropDown() {
    try {

        // const existingDoctor = await AuthModel.find({ type: "Doctor" });

        // if (!existingDoctor) {
        //     return {
        //         success: false,
        //         message: "NO DATA FOUND!",
        //         status: 404,
        //     };
        // }

        const doctor = await doctorModel.find()

        if (!doctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            doctor,
            status: 200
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


// ========== Get All Doctor For Drop Down ==========
async function getAllDoctorForDropDown() {
    try {

        const existingDoctor = await AuthModel.find({ type: "Doctor" });

        if (!existingDoctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        // const doctor = await doctorModel.find()

        if (!existingDoctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            doctor: existingDoctor,
            status: 200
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

// ========== Get Doctor By Id ==========
async function getDoctorById(doctorId) {
    try {

        const existingDoctor = await doctorModel.findById(doctorId);

        if (!existingDoctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const doctor = await doctorModel.findById(doctorId);

        return {
            success: true,
            message: "DATA REGISTERED SUCCESSFULLY",
            doctor,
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

// ========== Update Doctor ==========
async function updateDoctor(name, email, mobilenumber, address, city, clinicsName, doctorId) {
    try {

        const existingDoctor = await doctorModel.findById(doctorId);

        if (!existingDoctor) {
            return {
                success: false,
                message: "DOCTOR NOT REGISTERED!",
                status: 404,
            };
        }

        const updateDoctor = await doctorModel.findByIdAndUpdate(doctorId, {
            $set: {
                name, email, mobilenumber, address, city, clinicsName
            }
        }, { new: true });

        return {
            success: true,
            message: "PROBLEM REGISTERED SUCCESSFULLY",
            updateDoctor,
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

// ========== Delete Doctor ==========
async function deleteDoctor(doctorId) {
    try {

        const existingDoctor = await doctorModel.findById(doctorId);

        if (!existingDoctor) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const deleteDoctor = await doctorModel.findByIdAndDelete(doctorId)

        return {
            success: true,
            message: "DATA DELETE SUCCESSFULLY",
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

// ========== Search Doctor ==========
async function searchDoctor(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { name: { $regex: searchQuery, $options: 'i' } },
                    { email: { $regex: searchQuery, $options: 'i' } },
                    { branch: { $regex: searchQuery, $options: 'i' } },
                    { mobilenumber: searchQuery }
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await doctorModel.countDocuments(searchFilter);

        const doctor = await doctorModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (doctor.length === 0) {
            return {
                success: false,
                message: "No doctor found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            doctor: doctor,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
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

//======== Search Doctor For DropDown ==========
async function searchBranchForDropDown(searchQuery) {
    try {

        let searchFilter = { $and: [{ type: 'Doctor' }] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { name: { $regex: searchQuery, $options: 'i' } },
                    { email: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }


        const doctor = await AuthModel.find(searchFilter);

        if (doctor.length === 0) {
            return {
                success: false,
                message: "No doctor found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            doctor: doctor,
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

module.exports = { registerDoctor, getAllDoctor, getDoctorById, updateDoctor, deleteDoctor, searchDoctor, getAllDoctorRefForDropDown,getAllDoctorForDropDown, searchBranchForDropDown }