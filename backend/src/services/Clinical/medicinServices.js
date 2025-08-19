const MedicalModel = require('../../models/master/master.medical.model');
const PatientMedicinModel = require('../../models/Clinical/medicinModel');
const AuthModel = require('../../models/auth/authModel');
const PatientModel = require('../../models/Receptionist/PatientDetailModel')

async function addPatientMedicines(patientId, medicineIds, medicineNames, medicinAddedBy) {
    try {
        const doctor = await AuthModel.findById(medicinAddedBy);
        if (!doctor) {
            return {
                success: false,
                message: "Doctor not found",
                status: 404,
            };
        }
        let patientMedicin = await PatientMedicinModel.findOne({ patientId });
        if (!patientMedicin) {
            patientMedicin = new PatientMedicinModel({
                patientId,
                medicinAddedBy: medicinAddedBy,
                medicin: []
            });
        }
        if (medicineIds) {
            const medicines = await MedicalModel.find({ '_id': { $in: medicineIds } });
            if (!medicines || medicines.length === 0) {
                return {
                    success: false,
                    message: "Some or all medicines not found",
                    status: 404,
                };
            }

            medicines.forEach(medicine => {
                patientMedicin.medicin.push({
                    medId: medicine._id,
                    medicinName: medicine.medicinename,
                    dose: medicine.dose,
                    qty: medicine.qty
                })
            })
            await patientMedicin.save();

            return {
                success: true,
                message: "Medicines added to patient successfully",
                patientMedicin,
                status: 201,
            };
        }
        if (medicineNames) {
            medicineNames.forEach(mName => {
                const existingMedicine = patientMedicin.medicin.find(item =>
                    item.medicinName.toString() === mName.toString()
                );

                if (existingMedicine) {
                    patientMedicin.medicin.push({
                        medId: existingMedicine.medId,
                        medicinName: existingMedicine.medicinName,
                        dose: existingMedicine.dose,
                        qty: existingMedicine.qty,
                        remark: existingMedicine.remark,
                    });
                }
            });

            await patientMedicin.save();

            return {
                success: true,
                message: "Medicines added to patient successfully",
                patientMedicin,
                status: 201,
            };
        }

    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}


async function viewPatientMedicines(patientMedicinId, page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const patientMedicin = await PatientMedicinModel.findOne({ patientId: patientMedicinId });

        if (patientMedicin && patientMedicin.medicin) {
            // Sort the 'medicin' array by 'createdAt' in ascending order
            patientMedicin.medicin.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        console.log(patientMedicin.medicin);


        if (!patientMedicin) {
            return {
                success: false,
                message: "Patient Medicines not found",
                status: 404,
            };
        }

        const authId = patientMedicin.medicinAddedBy;
        const authData = await AuthModel.findById(authId);
        // Count the total number of medicines
        const totalMedicines = patientMedicin.medicin.length;

        // Get the paginated medicines
        const paginatedMedicines = patientMedicin.medicin.slice(skip, skip + limit);

        return {
            success: true,
            message: "Patient Medicines found",
            patientMedicin: {
                ...patientMedicin._doc, // Include other fields, if necessary
                medicinAddedBy: authData.name,
                medicin: paginatedMedicines, // Return only the paginated medicines
            },
            totalCount: totalMedicines, // Total number of medicines
            currentPage: page,
            totalPages: Math.ceil(totalMedicines / limit), // Calculate total pages
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}


async function updatePatientMedicine(patientMedicinId, medicinId, medicinAddedBy, updateData) {
    try {

        const patientMedicin = await PatientMedicinModel.findById(patientMedicinId);
        if (!patientMedicin) {
            return {
                success: false,
                message: "Patient Medicines not found",
                status: 404,
            };
        }

        const medicine = patientMedicin.medicin.id(medicinId);
        if (!medicine) {
            return {
                success: false,
                message: "Medicine not found",
                status: 404,
            };
        }
        patientMedicin.medicinAddedBy = medicinAddedBy;
        medicine.medicinName = updateData.medicinName || medicine.medicinName;
        medicine.dose = updateData.dose || medicine.dose;
        medicine.qty = updateData.qty || medicine.qty;
        medicine.remark = updateData.remark;

        await patientMedicin.save();

        return {
            success: true,
            message: "Medicine updated successfully",
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function deletePatientMedicines(patientMedicinId, deleteMedicinId) {
    try {

        const patientMedicin = await PatientMedicinModel.findById(patientMedicinId);
        if (!patientMedicin) {
            return {
                success: false,
                message: "Patient Medicines not found",
                status: 404,
            };
        }

        const initialLength = patientMedicin.medicin.length;
        patientMedicin.medicin = patientMedicin.medicin.filter(medicin => medicin._id.toString() !== deleteMedicinId);

        if (patientMedicin.medicin.length < initialLength) {
            await patientMedicin.save();
            return {
                success: true,
                message: "Medicine deleted successfully",
                status: 200,
            };
        } else {
            return {
                success: false,
                message: "Medicine not found",
                status: 404,
            };
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

// const printMedicin = async (patientId, medIds) => {
//     try {
//         const patientRecord = await PatientMedicinModel.findOne({ patientId });

//         if (!patientRecord) {
//             return {
//                 success: false,
//                 message: "No record found for the given patientId!",
//                 status: 404,
//             };
//         }

//         const medicinesData = patientRecord.medicin.filter(medicine => {
//             return medIds.includes(medicine._id.toString());
//         });

//         if (medicinesData.length === 0) {
//             return {
//                 success: false,
//                 message: "No medicines found for the given medIds!",
//                 status: 404,
//             };
//         }


//         let formattedMedicines;
//         if (patientRecord.medicinAddedBy) {
//             const addedByUser = await AuthModel.findById(patientRecord.medicinAddedBy);
//             formattedMedicines = medicinesData.map(medicine => ({
//                 ...medicine._doc,  // Spread the existing fields of the medicine object
//                 addedByName: addedByUser ? addedByUser.name : 'Unknown',  // Add the name of who added the medicine
//             }));
//             } else {
//                 formattedMedicines = medicinesData.map(medicine => ({
//                     ...medicine._doc,  // Spread the existing fields of the medicine object
//                     addedByName:'Unknown',  // Add the name of who added the medicine
//                 }));
//             }

//         return {
//             success: true,
//             message: "Medicines data retrieved successfully!",
//             medicines: formattedMedicines,
//             status: 200,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// };

const printMedicin = async (patientId, medIds) => {
    try {
        // Step 1: Fetch the patient record
        const patientRecord = await PatientMedicinModel.findOne({ patientId });
        console.log("patientRecord", patientRecord);

        if (!patientRecord) {
            return {
                success: false,
                message: "No record found for the given patientId!",
                status: 404,
            };
        }

        const patientData = await PatientModel.findById(patientId);

        if (!patientData) {
            return {
                success: false,
                message: "Patient Not Found!",
                status: 404,
            };
        }

        // Step 2: Filter the medicines based on medIds
        const medicinesData = patientRecord.medicin.filter(medicine => {
            return medIds.includes(medicine._id.toString());
        });

        if (medicinesData.length === 0) {
            return {
                success: false,
                message: "No medicines found for the given medIds!",
                status: 404,
            };
        }

        // Step 3: Fetch the user who added the medicines (if available)
        let addedByName = 'Unknown';
        if (patientRecord.medicinAddedBy) {
            const addedByUser = await AuthModel.findById(patientRecord.medicinAddedBy);
            if (addedByUser) {
                addedByName = addedByUser.name;
            }
        }

        // Step 4: Format the medicines data (without repeating addedByName)
        const formattedMedicines = medicinesData.map(medicine => ({
            ...medicine._doc,  // Spread the existing fields of the medicine object
        }));

        const patientDetails = {
            branch: patientData.branch,
            fname: patientData.firstName,
            lname: patientData.lastName,
            gender: patientData.gender,
            state: patientData.state,
            phoneNumber: patientData.phoneNumber,
            reference: patientData.reference
        };
        console.log("patientData", patientData);

        // Step 5: Return the result with medicines and addedByName (only once)
        return {
            success: true,
            message: "Medicines data retrieved successfully!",
            medicines: formattedMedicines,
            addedByName: addedByName,  // Only include addedByName once
            patientData: patientDetails,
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
};

const getGroupedMedicineByDate = async (patientId) => {
    try {
        const patientMedicin = await PatientMedicinModel.findOne({ patientId: patientId });

        if (!patientMedicin) {
            return {
                message: "Patient not found",
                success: false,
                status: 404,
            };
        }

        const { medicin } = patientMedicin;

        if (!medicin || medicin.length === 0) {
            return {
                message: "No medicine data available",
                success: false,
                status: 404,
            };
        }

        const groupByDate = (medicinArray) => {
            const groupedByDate = {};

            medicinArray.forEach((med) => {
                // Extract the date part (ignoring the time)
                const date = med?.createdAt ? new Date(med?.createdAt)?.toISOString().split('T')[0] : '';

                if (!groupedByDate[date]) {
                    groupedByDate[date] = [];
                }

                // Push the medicine record into the respective date group
                groupedByDate[date].push(med);
            });

            // Convert the object into an array of objects
            const groupedArray = Object.keys(groupedByDate).map((date) => ({
                date,
                medicines: groupedByDate[date],
            }));

            // Sort the grouped data by date in descending order
            return groupedArray.sort((a, b) => new Date(b.date) - new Date(a.date));
        };

        // Group the medicine data by date and sort it
        const groupedData = groupByDate(medicin);

        return {
            message: "Medicine data grouped by date fetched successfully",
            success: true,
            status: 200,
            data: groupedData,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
};



module.exports = {
    addPatientMedicines,
    viewPatientMedicines,
    updatePatientMedicine,
    deletePatientMedicines,
    printMedicin,
    getGroupedMedicineByDate
};
