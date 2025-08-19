const medicalModel = require('../../models/master/master.medical.model');

// ========== Add Medicine ==========
async function registerMedicine(medicinename, dose, qty) {
    try {
        const existingMedical = await medicalModel.findOne({ medicinename });

        if (existingMedical) {
            return {
                success: false,
                message: "MEDICINE ALREADY AVAILABLE!",
                status: 409,
            };
        }

        const newMedicine = new medicalModel({
             medicinename, dose, qty
        });

        await newMedicine.save();

        return {
            success: true,
            message: "DOCTOR REGISTERED SUCCESSFULLY",
            Problem: newMedicine,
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

// ========== Get All Medicine ==========
async function getAllMedicine(page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;

        const total = await medicalModel.countDocuments();

        const existingmedicine = await medicalModel.find();

        if (!existingmedicine) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const medicine = await medicalModel.find()
            .skip(skip)
            .limit(limit);

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            medicine,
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

// ========== Get Medicine By Id ==========
async function getMedicineById(medicineId) {
    try {

        const existingMedicine = await medicalModel.findById(medicineId);

        if (!existingMedicine) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const medicine = await medicalModel.findById(medicineId);

        return {
            success: true,
            message: "DATA REGISTERED SUCCESSFULLY",
            medicine,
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

// ========== Update Medicine ==========
async function updateMedicine(medicinename, dose, qty, medicineId) {
    try {

        const existingMedicine = await medicalModel.findById(medicineId);

        if (!existingMedicine) {
            return {
                success: false,
                message: "MEDICINE NOT REGISTERED!",
                status: 404,
            };
        }

        const updateDoctor = await medicalModel.findByIdAndUpdate(medicineId, {
            $set: {
              medicinename, dose, qty
            }
        }, { new: true });

        return {
            success: true,
            message: "MEDICINE UPDATE SUCCESSFULLY",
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

// ========== Delete Medicine ==========
async function deleteMedicine(medicineId) {
    try {

        const existingMedicine = await medicalModel.findById(medicineId);

        if (!existingMedicine) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const deleteMedicine = await medicalModel.findByIdAndDelete(medicineId)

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

// ========== Search Medicine ==========
async function searchMedicine(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [  
                    { medicinename: { $regex: searchQuery, $options: 'i' } },
                    { dose: { $regex: searchQuery, $options: 'i' } },
                    { qty: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await medicalModel.countDocuments(searchFilter);

        const medicine = await medicalModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (medicine.length === 0) {
            return {
                success: false,
                message: "No medicine found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "MEDICINE GET SUCCESSFULLY",
            medicine,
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

//=====================search Medicine without pagination ============
async function searchMedicinewithoutpagination(searchQuery) {
    try {
        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [  
                    { medicinename: { $regex: searchQuery, $options: 'i' } },
                    { dose: { $regex: searchQuery, $options: 'i' } },
                    { qty: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const medicine = await medicalModel.find(searchFilter);

        if (medicine.length === 0) {
            return {
                success: false,
                message: "No medicine found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Medicine retrieved successfully",
            medicine,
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


// ========== Get All Medicine without pagination ==========

async function getAllMedicineWithoutPagination() {
    try {


        const existingmedicine = await medicalModel.find();

        if (!existingmedicine) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const medicine = await medicalModel.find()

        return {
            success: true,
            message: "DATA SUCCESSFULLY",
            medicine,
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

module.exports = { registerMedicine, getAllMedicine, getMedicineById, updateMedicine, deleteMedicine, searchMedicine,searchMedicinewithoutpagination,getAllMedicineWithoutPagination }