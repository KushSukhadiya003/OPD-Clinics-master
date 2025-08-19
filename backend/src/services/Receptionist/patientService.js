const PatientModel = require('../../models/Receptionist/patientModel');
const PatientDetailModel = require('../../models/Receptionist/PatientDetailModel');
const AppointmentModel = require('../../models/Receptionist/AppointmentModel');
const consultantBillingModel = require('../../models/Billing/consultant');
const finalbillingModel = require('../../models/Billing/finalBilling');
const crypto = require('crypto');
require('dotenv').config();
const nodemailer = require('nodemailer');
const exceljs = require('exceljs');
const path = require('path');
const fs = require('fs');
const AuthModel = require('../../models/auth/authModel');
const feedbackModel = require('../../models/Clinical/feedbackModel');
const { sendEmail } = require('../../utils/emailUtils');
const facebookService = require('./facebookService');
const { isDataView } = require('util/types');


// ====== Genrate OTP ======
async function generateOtp() {
    return crypto.randomInt(100000, 999999).toString();
}

// ====== Send OTP ======
async function sendOtpEmail(otp) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.ADMIN_MAIL,
        subject: 'Your OTP Code',
        text: `Your OTP code is ${otp}`,
    };

    await transporter.sendMail(mailOptions);
}

const generateUniqueCode = async () => {
    let isUnique = false;
    let newCode;

    // Keep generating a new code until it's unique
    while (!isUnique) {
        newCode = Math.floor(1000 + Math.random() * 9000).toString();  // Generate a random 4-digit code
        const existingCode = await PatientModel.findOne({ patientcode: newCode });

        // If the code is not found in the database, it's unique
        if (!existingCode) {
            isUnique = true;
        }
    }

    return newCode;
};

const generateUniqueReferralCode = async () => {
    let isUnique = false;
    let newCode;
    while (!isUnique) {
        newCode = Math.floor(1000 + Math.random() * 9000).toString();
        const existingCode = await PatientModel.findOne({ referralCode: newCode });
        if (!existingCode) isUnique = true;
    }
    return newCode;
};

const processLeadsForPage = async (accessToken) => {
    try {
        // Step 1: Fetch Facebook page details
        const pageDetails = await facebookService.getFacebookPageDetails(accessToken);

        // Loop through all pages and process each one
        for (const page of pageDetails.data) {
            const pageAccessToken = page.access_token;
            const pageId = page.id;

            // Step 2: Fetch active lead forms for the page
            const activeForms = await facebookService.getActiveLeadForms(pageId, pageAccessToken);
            console.log("activeForms", activeForms);


            for (const form of activeForms) {

                // Step 3: Fetch leads from the active form
                const leads = await facebookService.getLeadsFromForm(form.id, pageAccessToken);

                console.log("leads", leads);


                // Step 4: Process each lead
                for (const lead of leads) {
                    const leadData = mapLeadToPatientData(lead);

                    const uniqueCode = await generateUniqueCode();
                    const referralCodeGenrate = await generateUniqueReferralCode();
                    leadData.referralCode = referralCodeGenrate;
                    leadData.patientcode = uniqueCode;
                    leadData.leadFrom = form.name;

                    console.log("leadData", leadData)

                    await registerPatient(leadData); // Register the patient
                }
            }
        }
    } catch (error) {
        console.error("Error processing Facebook leads:", error);
    }
};

// Function to map the Facebook lead data to the required patient schema
const mapLeadToPatientData = (lead) => {
    const fieldData = lead.field_data.reduce((acc, field) => {
        acc[field.name] = field.values ? field.values[0] : null;
        return acc;
    }, {});

    let firstName = "";
    let lastName = "";

    if (fieldData.full_name) {
        const nameParts = fieldData.full_name.trim().split(" ");
        firstName = nameParts[0];
        lastName = nameParts.slice(1).join(" ") || ""; // Handle cases where only one name is provided
    }

    let phoneNumber = fieldData.phone_number || '';
    phoneNumber = normalizePhoneNumber(phoneNumber);

    return {
        firstName: firstName || '',
        lastName: lastName || '',
        phoneNumber: phoneNumber,
        city: fieldData.city || '',
        campaign: [{ cname: "Facebook Campaign" }],
        leadStatus: "New",
        leadReceived: "Auto-generated",
    };
};

const normalizePhoneNumber = (phone) => {
    phone = phone.replace(/\D/g, ""); // Remove non-numeric characters

    if (phone.startsWith("91") && phone.length === 12) {
        return `+${phone}`;
    } else if (phone.startsWith("+91") && phone.length === 13) {
        return phone;
    } else if (phone.length === 10) {
        return `+91${phone}`;
    }

    return phone; // Return as is if it doesn't match known formats
};

// ========== Genrate New File ==========
async function registerPatient(pdata) {
    try {
        const existingPatient = await PatientModel.findOne({ phoneNumber: pdata.phoneNumber });

        if (existingPatient) {  
            return {
                success: false,
                message: "PATIENT ALREADY REGISTERED!",
                status: 409,
            };
        }

        const campaigns = Array.isArray(pdata.campaign) ? pdata.campaign : [pdata.campaign];
        // Create the first entry for the update history
        const updatedHistoryEntry = {
            updatedBy: pdata.leadGenratedBy, // The user who registered the patient
            // updatedRecord: pdata,            // Initial registration data
            updatedRecord: { ...pdata, campaign: campaigns },
            timestamp: new Date(),
        };

        // Add the history entry into the new patient's update history field
        const newPatient = new PatientModel({
            ...pdata,
            campaign: campaigns,
            updateHistory: [updatedHistoryEntry] // First history entry at registration
        });

        await newPatient.save();

        return {
            success: true,
            message: "PATIENT REGISTERED SUCCESSFULLY",
            patient: newPatient,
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

// async function registerPatient(pdata) {
//     try {
//         console.log("Registering patient with data:", pdata);
//         const existingPatient = await PatientModel.findOne({ phoneNumber: pdata.phoneNumber });

//         if (existingPatient) {
//             return {
//                 success: false,
//                 message: "PATIENT ALREADY REGISTERED!",
//                 status: 409,
//             };
//         }

//         const newPatient = new PatientModel(pdata);
//         await newPatient.save();

//         return {
//             success: true,
//             message: "PATIENT REGISTERED SUCCESSFULLY",
//             patient: newPatient,
//             status: 201,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

// ========== Update Patient ==========
// async function upadtePatient(patientData) {
//     try {
//       const existingPatient = await PatientModel.findById(patientData.patientId);

//       if (!existingPatient) {
//         return {
//           success: false,
//           message: "PATIENT NOT AVAILABLE!",
//           status: 409,
//         };
//       }

//       const authModel = await AuthModel.findOne({ token: patientData.token });
//       if (!authModel) {
//         return {
//           success: false,
//           message: "USER NOT FOUND!",
//           status: 404,
//         };
//       }

//       // Get the previous values to store in history
//       const previousRecord = {
//         firstName: existingPatient.firstName,
//         middleName: existingPatient.middleName,
//         lastName: existingPatient.lastName,
//         phoneNumber: existingPatient.phoneNumber,
//         branch: existingPatient.branch,
//         remark: existingPatient.remark,
//         reference: existingPatient.reference,
//         issue: existingPatient.problem,
//       };

//       // Prepare updatedHistoryEntry with both old and new values
//       const updatedHistoryEntry = {
//         updatedBy: authModel._id,
//         updatedRecord: patientData,
//         previousRecord: previousRecord,  // Include old values for comparison
//         timestamp: new Date(),
//       };

//       const PatientUpdate = await PatientModel.findByIdAndUpdate(patientData.patientId, {
//         $set: patientData,
//         $push: { updateHistory: updatedHistoryEntry }
//       }, { new: true });

//       return {
//         success: true,
//         message: "PATIENT UPDATE SUCCESSFULLY",
//         patient: PatientUpdate,
//         status: 200,
//       };
//     } catch (error) {
//       console.error('Error:', error);
//       return {
//         message: "Internal Server Error",
//         success: false,
//         status: 500,
//       };
//     }
//   }

// async function upadtePatient(patientData) {
//     try {

//         const existingPatient = await PatientModel.findById(patientData.patientId);

//         if (!existingPatient) {
//             return {
//                 success: false,
//                 message: "PATIENT NOT AVAILSBLE!",
//                 status: 409,
//             };
//         }
//         const authModel = await AuthModel.findOne({ token: patientData.token });
//         if (!authModel) {
//             return {
//                 success: false,
//                 message: "USER NOT FOUND!",
//                 status: 404,
//             };
//         }

//         const updatedHistoryEntry = {
//             updatedBy: authModel._id,  
//             updatedRecord: patientData,
//             timestamp: new Date(),
//         };

//         const PatientUpdate = await PatientModel.findByIdAndUpdate(patientData.patientId, {
//             $set:
//                 patientData,
//                 $push: {
//                     updateHistory: updatedHistoryEntry  
//                 }
//         }, { new: true });
//         console.log("patientId",patientData.patientId);

//         const AppointmentData = await AppointmentModel.find({patientId:patientData.patientId});

//         const updatedFields = {
//             firstName: patientData.firstName,
//             middleName: patientData.middleName,
//             lastName: patientData.lastName,
//             phoneNumber: patientData.phoneNumber,
//             branch: patientData.branch,
//             remark: patientData.remark,
//             reference: patientData.reference,
//             issue: patientData.problem,
//             photo: patientData.photo
//         };

//         const updatedAppointments = await AppointmentModel.updateMany(
//             { patientId: patientData.patientId },
//             { $set: updatedFields }
//         );



//         return {
//             success: true,
//             message: "PATIENT UPDATE SUCCESSFULLY",
//             patient: PatientUpdate,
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
// }
// async function upadtePatient(patientData) {
//     try {
//         const existingPatient = await PatientModel.findById(patientData.patientId);

//         if (!existingPatient) {
//             return {
//                 success: false,
//                 message: "PATIENT NOT AVAILABLE!",
//                 status: 409,
//             };
//         }

//         const authModel = await AuthModel.findOne({ token: patientData.token });
//         if (!authModel) {
//             return {
//                 success: false,
//                 message: "USER NOT FOUND!",
//                 status: 404,
//             };
//         }

//         const updatedHistoryEntry = {
//             updatedBy: authModel._id,  
//             updatedRecord: patientData,
//             timestamp: new Date(),
//         };

//         // Prepare the update object
//         const updateData = {
//             $set: {
//                 firstName: patientData.firstName,
//                 middleName: patientData.middleName,
//                 lastName: patientData.lastName,
//                 phoneNumber: patientData.phoneNumber,
//                 branch: patientData.branch,
//                 remark: patientData.remark,
//                 reference: patientData.reference,
//                 issue: patientData.problem,
//                 // Only update photo if provided
//                 ...(patientData.photo ? { photo: patientData.photo } : {})
//             },
//             $push: {
//                 updateHistory: updatedHistoryEntry  
//             }
//         };

//         const PatientUpdate = await PatientModel.findByIdAndUpdate(patientData.patientId, updateData, { new: true });

//         console.log("patientId", patientData.patientId);

//         // Update the appointment data
//         const updatedAppointments = await AppointmentModel.updateMany(
//             { patientId: patientData.patientId },
//             {
//                 $set: {
//                     firstName: patientData.firstName,
//                     middleName: patientData.middleName,
//                     lastName: patientData.lastName,
//                     phoneNumber: patientData.phoneNumber,
//                     branch: patientData.branch,
//                     remark: patientData.remark,
//                     reference: patientData.reference,
//                     issue: patientData.problem,
//                     // Only update photo if provided
//                     ...(patientData.photo ? { photo: patientData.photo } : {})
//                 }
//             }
//         );

//         return {
//             success: true,
//             message: "PATIENT UPDATED SUCCESSFULLY",
//             patient: PatientUpdate,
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
// }
async function upadtePatient(patientData) {
    try {
        const existingPatient = await PatientModel.findById(patientData.patientId);

        if (!existingPatient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }

        const authModel = await AuthModel.findOne({ token: patientData.token });
        if (!authModel) {
            return {
                success: false,
                message: "USER NOT FOUND!",
                status: 404,
            };
        }

        // Prepare the update object
        const updateData = {
            $set: {
                firstName: patientData.firstName,
                middleName: patientData.middleName,
                lastName: patientData.lastName,
                gender: patientData.gender,
                dateOfBirth: patientData.dateOfBirth,
                nationality: patientData.nationality,
                country: patientData.country,
                state: patientData.state,
                city: patientData.city,
                area: patientData.area,
                address: patientData.address,
                pincode: patientData.pincode,
                phoneNumber: patientData.phoneNumber,
                email: patientData.email,
                occupation: patientData.occupation,
                bloodGroup: patientData.bloodGroup,
                branch: patientData.branch,
                leadReceived: patientData.leadReceived,
                problem: patientData.problem,
                leadStatus: patientData.leadStatus,
                leadFrom: patientData.leadFrom,
                campaign: patientData.campaign,
                reference: patientData.reference,
                remark: patientData.remark,
                nextFollowUpDate: patientData.nextFollowUpDate,
                from: patientData.from,
                to: patientData.to,
                doctorName: patientData.doctorName,
                counselorAssign: patientData.counselorAssign,
                leadFollowUpRemark: patientData.leadFollowUpRemark,
                doctorEmail: patientData.doctorEmail,
                leadGenratedBy: authModel._id,
                // Only update photo if provided
                ...(patientData.photo ? { photo: patientData.photo } : {})
            },
            $push: {
                updateHistory: {
                    updatedBy: authModel._id,
                    updatedRecord: {
                        ...patientData,
                        // Include the current or new photo in update history
                        photo: patientData.photo || existingPatient.photo
                    },
                    timestamp: new Date(),
                }
            }
        };

        const PatientUpdate = await PatientModel.findByIdAndUpdate(patientData.patientId, updateData, { new: true });

        console.log("patientId", patientData.patientId);

        // Update the appointment data
        const updatedAppointments = await AppointmentModel.updateMany(
            { patientId: patientData.patientId },
            {
                $set: {
                    firstName: patientData.firstName,
                    middleName: patientData.middleName,
                    lastName: patientData.lastName,
                    phoneNumber: patientData.phoneNumber,
                    branch: patientData.branch,
                    remark: patientData.remark,
                    reference: patientData.reference,
                    issue: patientData.problem,
                    // Only update photo if provided
                    ...(patientData.photo ? { photo: patientData.photo } : {})
                }
            }
        );

        return {
            success: true,
            message: "PATIENT UPDATED SUCCESSFULLY",
            patient: PatientUpdate,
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



// =========== Delete Patient send otp ==========

async function deletePatient(patientIds) {
    try {
        const patients = await PatientModel.find({ _id: { $in: patientIds } });

        if (patients.length !== patientIds.length) {
            return {
                success: false,
                message: "Some patients not available!",
                status: 409,
            };
        }

        const otp = await generateOtp();
        console.log("OTP :::: ", otp);


        await PatientModel.updateMany(
            { _id: { $in: patientIds } },
            { deleteotp: otp }
        );

        await sendOtpEmail(otp);

        return {
            success: true,
            message: "OTP sent to email for patient deletion.",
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

//============ Verify otp for delete user ==================
async function verifyOtp(patientIds, otp) {
    try {

        const patients = await PatientModel.find({ _id: { $in: patientIds } });

        if (patients.length !== patientIds.length) {
            return {
                success: false,
                message: "Some patients not found!",
                status: 404,
            };
        }

        for (const patient of patients) {
            if (patient.deleteotp !== otp) {
                return {
                    success: false,
                    message: "Invalid OTP!",
                    status: 401,
                };
            }
        }

        await PatientModel.deleteMany({ _id: { $in: patientIds } });

        return {
            success: true,
            message: "OTP verified and patients deleted successfully.",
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

// =========== Get All Patient ===========
async function getAllPatient(page, limit) {
    try {
        // Set default values for pagination
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Count the total number of patients with the applied filter
        const total = await PatientModel.countDocuments();

        // Retrieve patients based on the filter and pagination
        const existingPatient = await PatientModel.find()
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1, _id: -1 });

        if (!existingPatient || existingPatient.length === 0) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }

        // Map through the patients to modify their data
        const modifiedPatients = await Promise.all(existingPatient.map(async (patient) => {
            let leadGeneratedByName = null;
            if (patient.leadGenratedBy) {
                const leadGeneratedByUser = await AuthModel.findById(patient.leadGenratedBy);
                leadGeneratedByName = leadGeneratedByUser ? leadGeneratedByUser.name : null;
            }

            // Return the modified patient object with the new field `leadGeneratedByName`
            return {
                ...patient._doc,
                // barcodeUrl: `http://192.168.1.46:8000/barcodes/${patient.phoneNumber}.png`, // Add barcode URL
                leadGeneratedByName, // Include the name from `leadGeneratedBy`
            };
        }));

        // Return response with pagination and patient data
        return {
            success: true,
            message: "PATIENTS RETRIEVED SUCCESSFULLY",
            PatientData: modifiedPatients,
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

// =========== Get All Patient and Export to Excel ===========
// async function getAllPatientExport() {
//     try {

//         const existingPatient = await PatientModel.find()        

//         if (!existingPatient || existingPatient.length === 0) {
//             return {
//                 success: false,
//                 message: "PATIENT NOT AVAILABLE!",
//                 status: 409,
//             };
//         }

//         // Create Excel file
//         const workbook = new exceljs.Workbook();
//         const worksheet = workbook.addWorksheet('Patients');

//         // Set the column headers
//         worksheet.columns = [
//             { header: 'First Name', key: 'firstName', width: 20 },
//             { header: 'Last Name', key: 'lastName', width: 20 },
//             { header: 'Phone Number', key: 'phoneNumber', width: 15 },
//             { header: 'Email', key: 'email', width: 25 },
//             { header: 'Problem', key: 'problem', width: 30 },
//             { header: 'Patient Code', key: 'patientcode', width: 20 },
//             // { header: 'Barcode URL', key: 'barcodeUrl', width: 40 }
//         ];

//         // Add patient data to the worksheet
//         const modifiedPatients = existingPatient.map(patient => {
//             const barcodeUrl = `http://192.168.1.46:8000/barcodes/${patient.phoneNumber}.png`;
//             worksheet.addRow({
//                 firstName: patient.firstName,
//                 lastName: patient.lastName,
//                 phoneNumber: patient.phoneNumber,
//                 email: patient.email,
//                 problem: patient.problem,
//                 patientcode: patient.patientcode,
//                 // barcodeUrl: barcodeUrl
//             });
//             return {
//                 ...patient._doc,
//                 barcodeUrl
//             };
//         });

//         // Save Excel file
//         const exportFilePath = path.join(__dirname, '../../public/exports', 'patients.xlsx');
//         const dir = path.dirname(exportFilePath);
//         if (!fs.existsSync(dir)) {
//             fs.mkdirSync(dir, { recursive: true });
//         }
//         await workbook.xlsx.writeFile(exportFilePath);

//         return {
//             success: true,
//             message: "PATIENT DATA EXPORTED SUCCESSFULLY",
//             downloadUrl: `http://147.79.67.218:4000/exports/patients.xlsx`,
//             PatientData: modifiedPatients,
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
// }

async function getAllPatientExport() {
    try {
        const existingPatient = await PatientModel.find();

        // Log existing patients for debugging
        console.log('Existing Patients:', existingPatient);

        if (!existingPatient || existingPatient.length === 0) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }

        // Create Excel file
        const workbook = new exceljs.Workbook();
        const worksheet = workbook.addWorksheet('Patients');

        // Set the column headers
        worksheet.columns = [
            { header: 'First Name', key: 'firstName', width: 20 },
            { header: 'Last Name', key: 'lastName', width: 20 },
            { header: 'Phone Number', key: 'phoneNumber', width: 15 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Problem', key: 'problem', width: 30 },
            { header: 'Patient Code', key: 'patientcode', width: 20 },
            // { header: 'Barcode URL', key: 'barcodeUrl', width: 40 }
        ];

        // Log before adding rows
        console.log('Adding patient data to the worksheet...');

        // Add patient data to the worksheet
        existingPatient.forEach(patient => {
            const barcodeUrl = `http://192.168.1.46:8000/barcodes/${patient.phoneNumber}.png`;

            worksheet.addRow({
                firstName: patient.firstName,
                lastName: patient.lastName,
                phoneNumber: patient.phoneNumber,
                email: patient.email,
                problem: patient.problem,
                patientcode: patient.patientcode,
                // barcodeUrl: barcodeUrl
            });
        });

        // Save Excel file
        const exportFilePath = path.join(__dirname, '../../public/exports', 'patients.xlsx');
        const dir = path.dirname(exportFilePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        await workbook.xlsx.writeFile(exportFilePath);
        console.log('Excel file written successfully.');

        return {
            success: true,
            message: "PATIENT DATA EXPORTED SUCCESSFULLY",
            downloadUrl: `https://sculptskincare.cloud//exports/patients.xlsx`,
            PatientData: existingPatient,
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

// ========== Get All Patient For Drop Down ==========
async function getAllPatientForDropDown() {
    try {

        const existingPatient = await PatientModel.find()

        if (!existingPatient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILSBLE!",
                status: 409,
            };
        }

        const modifiedPatients = existingPatient.map(patient => {
            return {
                ...patient._doc,
                barcodeUrl: `http://192.168.1.46:8000/barcodes/${patient.phoneNumber}.png`
            };
        });

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            PatientData: modifiedPatients,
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

// ============ update checked patient ==============
async function updateCheck(patientId, isch) {
    try {
        const patient = await PatientModel.findById(patientId);
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILSBLE!",
                status: 409,
            };
        }

        patient.isChecked = isch;
        await patient.save();

        return {
            success: true,
            message: "CHECKED CHANGE SUCCESSFULLY",
            status: 200,
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function deleteCheckedPatients(){
//     try{
//         const patient = await PatientModel.find({isChecked===true});

//     }catch(error){
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }


// =========== Get Patient By Id ===========
async function getPatientById(patientId) {
    try {
        // Fetch the patient and populate the 'authName' from the 'AuthModel' based on the 'updatedBy' field
        const existingPatient = await PatientModel.findById(patientId)
            .populate({
                path: 'updateHistory.updatedBy',
                select: 'name',
                model: 'auth',
                match: { updateHistory: { $exists: true, $ne: [] } }, // Match only if updateHistory is non-empty
            });
        if (!existingPatient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }
        return {
            success: true,
            message: "PATIENT FETCHED SUCCESSFULLY",
            PatientData: existingPatient,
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


// ========== Search All Patient ==========
async function searchPatient(page, limit, searchQuery, startDate, endDate, status) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = {};

        // Convert searchQuery to a number if it's a valid number
        const isNumericQuery = !isNaN(searchQuery);

        if (searchQuery) {
            searchFilter.$or = [
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { state: { $regex: searchQuery, $options: 'i' } },
                { city: { $regex: searchQuery, $options: 'i' } },
                { area: { $regex: searchQuery, $options: 'i' } },
                { pincode: { $regex: searchQuery, $options: 'i' } },
                { patientName: { $regex: searchQuery, $options: 'i' } },
                { phoneNumber: { $regex: searchQuery, $options: 'i' } },
            ];

            // Add phone number search (convert to number if valid)
            if (isNumericQuery) {
                searchFilter.$or.push({ phoneNumber: parseInt(searchQuery, 10) });
            }
        }

        // Date range filter
        if (startDate || endDate) {
            searchFilter.createdAt = {};
            if (startDate) {
                searchFilter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                let endDateAdjusted = new Date(endDate);
                endDateAdjusted.setHours(23, 59, 59, 999);
                searchFilter.createdAt.$lte = endDateAdjusted;
            }
        }

        // Lead status filter
        if (status) {
            searchFilter.leadStatus = status;
        }

        console.log("🚀 ~ searchPatient ~ Final searchFilter:", JSON.stringify(searchFilter, null, 2));

        // Fetch total count and patients data
        const total = await PatientModel.countDocuments(searchFilter);

        const patients = await PatientModel.find(searchFilter)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1, _id: -1 });

        if (patients.length === 0) {
            return {
                success: false,
                message: "No patients found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            PatientData: patients,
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

//=========== Exal Download With Filter ===========
async function searchPatientExport(searchQuery, startDate, endDate, status) {
    try {
        let searchFilter = {};

        const isNumericQuery = !isNaN(searchQuery);

        if (searchQuery) {
            searchFilter.$or = [
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { state: { $regex: searchQuery, $options: 'i' } },
                { city: { $regex: searchQuery, $options: 'i' } },
                { area: { $regex: searchQuery, $options: 'i' } },
                { pincode: { $regex: searchQuery, $options: 'i' } },
                { patientName: { $regex: searchQuery, $options: 'i' } },
                { phoneNumber: { $regex: searchQuery, $options: 'i' } },
            ];

            if (isNumericQuery) {
                searchFilter.$or.push({ phoneNumber: parseInt(searchQuery, 10) });
            }
        }

        if (startDate || endDate) {
            searchFilter.createdAt = {};
            if (startDate) {
                searchFilter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                const endDateAdjusted = new Date(endDate);
                endDateAdjusted.setHours(23, 59, 59, 999);
                searchFilter.createdAt.$lte = endDateAdjusted;
            }
        }

        if (status) {
            searchFilter.leadStatus = status;
        }

        console.log("🚀 ~ searchPatient ~ Final searchFilter:", JSON.stringify(searchFilter, null, 2));

        const patients = await PatientModel.find(searchFilter).sort({ createdAt: -1, _id: -1 });

        if (patients.length === 0) {
            return {
                success: false,
                message: "No patients found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            PatientData: patients,
            totalCount: patients.length,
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


// ========== Search All Patient For Drop Down ==========
async function searchPatientForDropDown(searchQuery) {
    try {

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { firstName: { $regex: searchQuery, $options: 'i' } },
                    { lastName: { $regex: searchQuery, $options: 'i' } },
                    { email: { $regex: searchQuery, $options: 'i' } },
                    { country: { $regex: searchQuery, $options: 'i' } },
                    { state: { $regex: searchQuery, $options: 'i' } },
                    { city: { $regex: searchQuery, $options: 'i' } },
                    { area: { $regex: searchQuery, $options: 'i' } },
                    { pincode: { $regex: searchQuery, $options: 'i' } },
                    { patientName: { $regex: searchQuery, $options: 'i' } },
                    { phoneNumber: { $regex: searchQuery, $options: 'i' } }
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const patients = await PatientModel.find(searchFilter)

        if (patients.length === 0) {
            return {
                success: false,
                message: "No patients found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "PATIENT GET SUCCESSFULLY",
            PatientData: patients,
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

// ========== Get Patient By barcode ==========
async function getPatientByBarcode(barcode) {
    try {
        const patient = await PatientModel.findOne({ barcode });
        if (!patient) {
            return {
                success: false,
                message: "Patient not found with the given barcode.",
                status: 404,
            };
        }
        const appointment = await AppointmentModel.find({ patientId: patient._id }).sort({ dateOfAppointment: -1 });
        if (!appointment) {
            return {
                success: false,
                message: "Appointment not found with  the given patient.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Patientdata and appointment data found successfully",
            PatientData: patient,
            appointmentData: appointment,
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

// ========== GET ALL PATIENT DATA ==========
async function getPatientAllData(patientId) {
    try {
        // Fetch patient data
        const patient = await PatientModel.findById(patientId);
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT FOUND",
                status: 404,
            };
        }

        const appointments = await AppointmentModel.find({ patientId: patient._id }).sort({ dateOfAppointment: -1 });

        if (!appointments || appointments.length === 0) {
            return {
                success: false,
                message: "Appointments not found for the given patient.",
                status: 404,
            };
        }

        const updatedAppointments = await Promise.all(appointments.map(async (appointment) => {
            if (appointment.appointmentBookedBy) {
                const appointmentAddedBy = await AuthModel.findById(appointment.appointmentBookedBy);
                return {
                    ...appointment._doc,
                    appointmentAddedBy: appointmentAddedBy || null,
                };
            } else {
                return {
                    ...appointment._doc,
                    appointmentAddedBy: null,
                };
            }
        }));

        const feedback = await feedbackModel.find({ patientId: patient._id }).sort({ dateOfAppointment: -1 });

        if (!feedback || feedback.length === 0) {
            return {
                success: false,
                message: "Feedback not found for the given patient.",
                status: 404,
            };
        }

        const updatedFeedback = await Promise.all(feedback.map(async (feedback) => {
            if (feedback.feedbackeAddedBy) {
                const feedbackeBookedBy = await AuthModel.findById(feedback.feedbackeAddedBy);
                return {
                    ...feedback._doc,
                    feedbackeBookedBy: feedbackeBookedBy || null,
                };
            } else {
                return {
                    ...feedback._doc,
                    feedbackeBookedBy: null,
                };
            }
        }));

        return {
            success: true,
            message: "Patient data and appointment data found successfully",
            patientData: patient,
            appointmentData: updatedAppointments,
            feedbackData: updatedFeedback,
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


async function getPatientAppointments(patientId, page, limit) {
    try {
        // Calculate how many documents to skip based on the page number
        const skip = (page - 1) * limit;

        // Fetch appointments for the patient with pagination
        const appointments = await AppointmentModel
            .find({ patientId: patientId })
            .sort({ dateOfAppointment: -1 })
            .skip(skip)
            .limit(limit);

        if (!appointments || appointments.length === 0) {
            return {
                success: false,
                message: "Appointments not found for the given patient.",
                status: 404,
            };
        }

        // Fetch additional information for each appointment
        const updatedAppointments = await Promise.all(appointments.map(async (appointment) => {
            if (appointment.appointmentBookedBy) {
                const appointmentAddedBy = await AuthModel.findById(appointment.appointmentBookedBy);
                return {
                    ...appointment._doc,
                    appointmentAddedBy: appointmentAddedBy || null,
                };
            } else {
                return {
                    ...appointment._doc,
                    appointmentAddedBy: null,
                };
            }
        }));

        // Get total number of appointments for pagination calculation
        const totalAppointments = await AppointmentModel.countDocuments({ patientId: patientId });

        return {
            success: true,
            message: "Appointments found successfully",
            appointmentData: updatedAppointments,
            totalPages: Math.ceil(totalAppointments / limit),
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


async function getPatientFeedback(patientId, page, limit) {
    try {
        // Calculate how many documents to skip based on the page number
        const skip = (page - 1) * limit;

        // Fetch feedbacks for the patient with pagination
        const feedbacks = await feedbackModel
            .find({ patientId: patientId })
            .sort({ dateOfAppointment: -1 })
            .skip(skip)
            .limit(limit);

        if (!feedbacks || feedbacks.length === 0) {
            return {
                success: false,
                message: "Feedbacks not found for the given patient.",
                status: 404,
            };
        }

        // Map the feedbacks to include feedbackBookedBy details
        const updatedFeedbacks = await Promise.all(feedbacks.map(async (feedback) => {
            if (feedback.feedbackeAddedBy) {
                const feedbackeBookedBy = await AuthModel.findById(feedback.feedbackeAddedBy);
                return {
                    ...feedback._doc,
                    feedbackeBookedBy: feedbackeBookedBy || null,
                };
            } else {
                return {
                    ...feedback._doc,
                    feedbackeBookedBy: null,
                };
            }
        }));

        // Get total number of feedbacks for pagination calculation
        const totalFeedbacks = await feedbackModel.countDocuments({ patientId: patientId });

        return {
            success: true,
            message: "Feedbacks found successfully",
            feedbackData: updatedFeedbacks,
            totalPages: Math.ceil(totalFeedbacks / limit),
            totalFeedbacks: totalFeedbacks,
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

async function dateWiseFollowupDate(date, page, limit, searchQuery) {
    try {
        let patients;
        let total;
        const skip = (page - 1) * limit;

        // Construct the base query
        const baseQuery = {};

        // Filter by date if provided
        if (date) {
            const queryDate = new Date(date);
            baseQuery.nextFollowUpDate = queryDate;
        }

        // Filter by search query if provided
        if (searchQuery) {
            baseQuery.$or = [
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                { phoneNumber: { $regex: searchQuery, $options: 'i' } },
            ];
        }

        // Execute the query with pagination and sorting
        patients = await PatientModel.find(baseQuery)
            .skip(skip)
            .limit(limit)
            .sort({ nextFollowUpDate: -1 });

        // Get the total number of documents matching the query
        total = await PatientModel.countDocuments(baseQuery);

        // If no patients are found
        if (!patients.length) {
            return {
                message: "No patients found for the given criteria",
                success: true,
                status: 200,
                data: [],
            };
        }

        return {
            message: "Patients retrieved successfully",
            success: true,
            status: 200,
            data: patients,
            totalPatients: total,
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

async function getAllFollowupDate() {
    try {
        let patients;
        const today = new Date()
        today.setHours(0, 0, 0, 0);

        patients = await PatientModel.find({ "nextFollowUpDate": { $gte: today } })



        if (!patients.length) {
            return {
                message: "No patients found for the given follow-up date",
                success: true,
                status: 200,
                data: [],
            };
        }

        return {
            message: "Patients retrieved successfully",
            success: true,
            status: 200,
            data: patients,
            totalPatients: patients.length,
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

// async function getcallLogHistory(patientId, page, limit) {
//     try {
//         // Fetch the patient by ID
//         const patient = await PatientModel.findById(patientId).exec();

//         // Check if patient exists
//         if (!patient) {
//             return {
//                 message: "Patient not found",
//                 success: false,
//                 status: 404,
//             };
//         }

//         // Ensure updateHistory is an array
//         const updateHistory = patient.updateHistory || [];

//         // Calculate start and end index for pagination
//         const startIndex = (page - 1) * limit;
//         const endIndex = startIndex + limit;

//         // Paginate the updateHistory
//         const paginatedData = updateHistory.slice(startIndex, endIndex);

//         // Prepare the response
//         const response = {
//             message: "Call log history fetched successfully",
//             success: true,
//             status: 200,
//             data: paginatedData,
//             total: updateHistory.length, // Total number of updates
//             currentPage:page, // Current page
//             limit, // Records per page
//             totalPages: Math.ceil(updateHistory.length / limit), // Total number of pages
//         };

//         return response;
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }


// async function getcallLogHistory(patientId, page, limit) {
//     try {
//         // Fetch the patient by ID
//         const patient = await PatientModel.findById(patientId).exec();

//         // Check if patient exists
//         if (!patient) {
//             return {
//                 message: "Patient not found",
//                 success: false,
//                 status: 404,
//             };
//         }

//         // Ensure updateHistory is an array
//         const updateHistory = patient.updateHistory || [];

//         // Sort updateHistory by timestamp in descending order
//         const sortedUpdateHistory = updateHistory.sort((a, b) => {
//             return new Date(b.timestamp.$date) - new Date(a.timestamp.$date);
//         });

//         // Calculate start and end index for pagination
//         const startIndex = (page - 1) * limit;
//         const endIndex = startIndex + limit;

//         // Paginate the sorted updateHistory
//         const paginatedData = sortedUpdateHistory.slice(startIndex, endIndex);

//         // Prepare the response
//         const response = {
//             message: "Call log history fetched successfully",
//             success: true,
//             status: 200,
//             data: paginatedData,
//             total: updateHistory.length, // Total number of updates
//             currentPage: page, // Current page
//             limit, // Records per page
//             totalPages: Math.ceil(updateHistory.length / limit), // Total number of pages
//         };

//         return response;
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function getcallLogHistory(patientId, page, limit) {
    try {
        const patient = await PatientModel.findById(patientId).exec();
        if (!patient) {
            return {
                message: "Patient not found",
                success: false,
                status: 404,
            };
        }

        const updateHistory = patient.updateHistory || [];
        const sortedUpdateHistory = updateHistory.sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });

        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = sortedUpdateHistory.slice(startIndex, endIndex);

        // Fetch the auth name for each updatedBy
        const dataWithAuthNames = await Promise.all(
            paginatedData.map(async (entry) => {
                const authData = await AuthModel.findById(entry.updatedBy);
                return {
                    updatedBy: entry.updatedBy,
                    authName: authData ? authData.name : 'Unknown', // Adding the authName
                    updatedRecord: entry.updatedRecord, // Directly taking the updatedRecord
                    timestamp: entry.timestamp,
                    _id: entry._id
                };
            })
        );

        const response = {
            message: "Call log history fetched successfully",
            success: true,
            status: 200,
            data: dataWithAuthNames, // Data with cleaned structure and authName included
            total: updateHistory.length,
            currentPage: page,
            limit,
            totalPages: Math.ceil(updateHistory.length / limit),
        };

        return response;
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}




// async function dateWisePatients(createdAt, startDate, endDate, searchQuery,page, limit) {
//     try {
//         let query = {};

//         // If createdAt is provided, filter by that date
//         if (createdAt) {
//             const startOfDay = new Date(new Date(createdAt).setHours(0, 0, 0, 0)); // 00:00:00
//             const endOfDay = new Date(new Date(createdAt).setHours(23, 59, 59, 999)); // 23:59:59

//             query.createdAt = {
//                 $gte: startOfDay,
//                 $lt: endOfDay
//             };
//         }

//         // If startDate and endDate are provided, filter by that date range
//         if (startDate && endDate) {
//             const start = new Date(new Date(startDate).setHours(0, 0, 0, 0)); // Start of the startDate
//             const end = new Date(new Date(endDate).setHours(23, 59, 59, 999)); // End of the endDate

//             query.createdAt = {
//                 $gte: start,
//                 $lt: end
//             };
//         }

//         // Log query for debugging
//         console.log("Query:", query);

//         // Pagination variables
//         const skip = (page - 1) * limit;

//         // Count total patients matching query
//         const totalPatients = await PatientModel.countDocuments(query);

//         // Fetch paginated patients
//         const patients = await PatientModel.find(query)
//             .select("-updateHistory")
//             .sort({ createdAt: -1 })
//             .skip(skip)
//             .limit(limit);

//         if (patients.length === 0) {
//             return {
//                 success: false,
//                 message: "No Patients found for the given date or date range",
//                 status: 404,
//             };
//         }

//         // Prepare an array to hold the result with appointment IDs and leadGeneratedByName
//         const results = await Promise.all(patients.map(async (patient) => {
//             // Find the appointments associated with the patient's _id
//             const appointments = await AppointmentModel.findOne({ patientId: patient._id }).select("_id");

//             // Initialize leadGeneratedByName as null
//             let leadGeneratedByName = null;

//             // If leadGenratedBy exists, fetch the name from AuthModel
//             if (patient.leadGenratedBy) {
//                 const leadGeneratedByUser = await AuthModel.findById(patient.leadGenratedBy).select("name");
//                 leadGeneratedByName = leadGeneratedByUser ? leadGeneratedByUser.name : null;
//             }

//             // Return the patient data along with appointmentId and leadGeneratedByName
//             return {
//                 patientId: patient._id,
//                 appointmentId: appointments ? appointments._id : null,
//                 leadGeneratedByName, // Add the fetched leadGeneratedByName
//                 ...patient.toObject()
//             };
//         }));

//         return {
//             success: true,
//             patients: results,
//             totalPatients,  // Total number of patients matching the query
//             totalPages: Math.ceil(totalPatients / limit),
//             currentPage: page,
//             pageSize: limit,
//             status: 200
//         };
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             success: false,
//             message: "Internal Server Error",
//             status: 500,
//         };
//     }
// }

async function dateWisePatients(createdAt, startDate, endDate, searchQuery, page, limit) {
    try {
        let query = {};

        // If createdAt is provided, filter by that date
        if (createdAt) {
            const startOfDay = new Date(new Date(createdAt).setHours(0, 0, 0, 0)); // 00:00:00
            const endOfDay = new Date(new Date(createdAt).setHours(23, 59, 59, 999)); // 23:59:59

            query.createdAt = { $gte: startOfDay, $lt: endOfDay };
        }

        // If startDate and endDate are provided, filter by that date range
        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setHours(0, 0, 0, 0)); // Start of the startDate
            const end = new Date(new Date(endDate).setHours(23, 59, 59, 999)); // End of the endDate

            query.createdAt = { $gte: start, $lt: end };
        }

        // If searchQuery is provided, apply search conditions
        if (searchQuery) {
            query.$or = [
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { state: { $regex: searchQuery, $options: 'i' } },
                { city: { $regex: searchQuery, $options: 'i' } },
                { area: { $regex: searchQuery, $options: 'i' } },
                { pincode: { $regex: searchQuery, $options: 'i' } },
                { patientName: { $regex: searchQuery, $options: 'i' } },
                { phoneNumber: { $regex: searchQuery, $options: 'i' } }
            ];
        }

        // Log query for debugging
        console.log("Query:", query);

        // Pagination variables
        const skip = (page - 1) * limit;

        // Count total patients matching query
        const totalPatients = await PatientModel.countDocuments(query);

        // Fetch paginated patients
        const patients = await PatientModel.find(query)
            .select("-updateHistory")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        if (patients.length === 0) {
            return {
                success: false,
                message: "No Patients found",
                status: 404,
            };
        }

        // Prepare an array to hold the result with appointment IDs and leadGeneratedByName
        const results = await Promise.all(patients.map(async (patient) => {
            // Find the appointments associated with the patient's _id
            const appointments = await AppointmentModel.findOne({ patientId: patient._id }).select("_id");

            // Initialize leadGeneratedByName as null
            let leadGeneratedByName = null;

            // If leadGenratedBy exists, fetch the name from AuthModel
            if (patient.leadGenratedBy) {
                const leadGeneratedByUser = await AuthModel.findById(patient.leadGenratedBy).select("name");
                leadGeneratedByName = leadGeneratedByUser ? leadGeneratedByUser.name : null;
            }

            // Return the patient data along with appointmentId and leadGeneratedByName
            return {
                patientId: patient._id,
                appointmentId: appointments ? appointments._id : null,
                leadGeneratedByName, // Add the fetched leadGeneratedByName
                ...patient.toObject()
            };
        }));

        return {
            success: true,
            patients: results,
            totalPatients,  // Total number of patients matching the query
            totalPages: Math.ceil(totalPatients / limit),
            currentPage: page,
            pageSize: limit,
            status: 200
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

//=========== Date wise patients export ===========
async function dateWisePatientsExports(createdAt, startDate, endDate, searchQuery) {
    console.log("createdAt, startDate, endDate, searchQuery", createdAt, startDate, endDate, searchQuery);

    try {
        let query = {};

        // Filter by specific date
        if (createdAt) {
            const startOfDay = new Date(new Date(createdAt).setHours(0, 0, 0, 0));
            const endOfDay = new Date(new Date(createdAt).setHours(23, 59, 59, 999));
            query.createdAt = { $gte: startOfDay, $lt: endOfDay };
        }

        // Filter by date range
        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setHours(0, 0, 0, 0));
            const end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
            query.createdAt = { $gte: start, $lt: end };
        }

        // Apply search filters
        if (searchQuery) {
            query.$or = [
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                { email: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { state: { $regex: searchQuery, $options: 'i' } },
                { city: { $regex: searchQuery, $options: 'i' } },
                { area: { $regex: searchQuery, $options: 'i' } },
                { pincode: { $regex: searchQuery, $options: 'i' } },
                { patientName: { $regex: searchQuery, $options: 'i' } },
                { phoneNumber: { $regex: searchQuery, $options: 'i' } },
            ];
        }

        console.log("Query:", query);

        // Fetch all matching patients (no pagination)
        const patients = await PatientModel.find(query)
            .select("-updateHistory")
            .sort({ createdAt: -1 });

        if (patients.length === 0) {
            return {
                success: false,
                message: "No Patients found",
                status: 404,
            };
        }

        // Build results with appointment ID and leadGeneratedByName
        const results = await Promise.all(patients.map(async (patient) => {
            const appointments = await AppointmentModel.findOne({ patientId: patient._id }).select("_id");

            let leadGeneratedByName = null;
            if (patient.leadGenratedBy) {
                const leadGeneratedByUser = await AuthModel.findById(patient.leadGenratedBy).select("name");
                leadGeneratedByName = leadGeneratedByUser ? leadGeneratedByUser.name : null;
            }

            return {
                patientId: patient._id,
                appointmentId: appointments ? appointments._id : null,
                leadGeneratedByName,
                ...patient.toObject()
            };
        }));

        return {
            success: true,
            patients: results,
            totalPatients: results.length,
            status: 200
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


async function selfRegistration(firstName, lastName, email, gender, phoneNumber, problem, dateOfBirth, type, studentDetails) {
    try {

        const { universityName, standard, idCardImage } = studentDetails || {};

        // Check if a patient with the given phone number already exists
        const existingPatient = await PatientModel.findOne({ phoneNumber });

        if (existingPatient) {
            return {
                success: false,
                message: "PATIENT ALREADY REGISTERED!",
                status: 409,
            };
        }
        const generateUniqueCode = async () => {
            let isUnique = false;
            let newCode;
            while (!isUnique) {
                newCode = Math.floor(1000 + Math.random() * 9000).toString();
                const existingCode = await PatientModel.findOne({ patientcode: newCode });
                if (!existingCode) isUnique = true;
            }
            return newCode;
        };

        const uniqueCode = await generateUniqueCode();

        const generateUniqueReferralCode = async () => {
            let isUnique = false;
            let newCode;
            while (!isUnique) {
                newCode = Math.floor(1000 + Math.random() * 9000).toString();
                const existingCode = await PatientModel.findOne({ referralCode: newCode });
                if (!existingCode) isUnique = true;
            }
            return newCode;
        };

        // Generate a unique referral code
        const referralCode = await generateUniqueReferralCode();

        // Create the first entry for the update history
        const updatedHistoryEntry = {
            // updatedBy: "SELF", // Indicates self-registration
            updatedRecord: { firstName, lastName, email, gender, phoneNumber, problem, dateOfBirth, type, studentDetails },
            timestamp: new Date(),
        };

        // Create the new patient object with the required fields
        const newPatient = new PatientModel({
            type,
            firstName,
            lastName,
            gender,
            email,
            phoneNumber,
            problem,
            patientcode: uniqueCode,
            referralCode,
            dateOfBirth,
            studentDetails: type === 'student' ? { universityName, standard, idCardImage } : undefined,
            updateHistory: [updatedHistoryEntry], // First history entry at registration
        });

        // Save the new patient in the database
        await newPatient.save();

        const subject = "Patient Self-Registration Successful";
        const text = `Dear ${firstName} ${lastName},\n\nYou have successfully registered as a patient. Your registration code is ${uniqueCode}.`;
        const html = `<div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; padding: 20px 0; background-color: #f4f4f4; border-radius: 8px 8px 0 0;">
                <img src="https://res.cloudinary.com/dgcbv3rdq/image/upload/v1728376861/sculpt_images/lnhyxjsnvypy8mxidy6s.png" alt="Logo" style="width: 150px; height: auto;">
            </div>
            <div style="padding: 20px; text-align: center;">
                <h2 style="color: #333;">Here’s your referral code for ${type} - ${firstName} ${lastName}</h2>
                <p style="font-size: 16px; color: #666;">Use the referral code below to refer someone or access your special benefits.</p>
                <div style="background-color: #f4f4f4; padding: 15px; border-radius: 4px; margin: 20px auto; display: inline-block; font-size: 24px; font-weight: bold; color: #333;">
                    ${referralCode} <!-- The referral code is inserted here -->
                </div>
                <p style="font-size: 14px; color: #999;">Thanks for being a part of Sculpt Skin Care. We appreciate your support!</p>
            </div>
            <div style="text-align: center; font-size: 12px; color: #999; padding: 15px 0; border-top: 1px solid #eaeaea;">
                © 2024 Sculpt Skin Care | 503, Swastik House, Kargil Chowk, Nandi Park Society, Piplod, Surat, Gujarat 395007 | <a href="#" style="color: #999; text-decoration: none;">Privacy Policy</a>
            </div>
        </div>
    </div>`;

        // await sendEmail(email, subject, text, html);

        return {
            success: true,
            message: "PATIENT SELF-REGISTERED SUCCESSFULLY",
            patient: newPatient,
            status: 201,
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


async function getClinicalById(patientId, req) {
    try {
        // const appointment = await AppointmentModel.findById(appointmentId);

        // if (!appointment) {
        //     return {
        //         success: false,
        //         message: "APPOINTMENT NOT FOUND!",
        //         status: 404,
        //         appointmentId
        //     };
        // }

        let patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT FOUND!",
                status: 404,
            };
        }

        // Fetch all consultant billings related to this patient (type 'ALL')
        const billings = await consultantBillingModel.find({ patientId: patientId, isenabled: 1 });

        // if (billings.length === 0) {
        //     return {
        //         success: false,
        //         message: "NO BILLINGS FOUND FOR PATIENT",
        //         status: 404,
        //     };
        // }

        // Fetch final billing data related to these billings
        const finalBillingData = await finalbillingModel.find({
            billIds: { $in: billings.map(billing => billing._id) }, // Match billIds with the consultant billing IDs
            patientId: patientId  // Ensure the patientId matches
        });

        // Utility function to sanitize and convert strings to numbers
        const sanitizeToNumber = (value) => {
            if (typeof value === 'string') {
                value = value.replace(/[^\d.-]/g, '');
            }
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        // Initialize pending amount counter
        let totalPendingAmountSum = 0;

        // Calculate the total pending amount sum
        finalBillingData.forEach(finalBilling => {
            const totalAmount = sanitizeToNumber(finalBilling.totalAmount);
            const paidAmount = sanitizeToNumber(finalBilling.paidAmount);
            const pendingAmount = totalAmount - paidAmount;
            totalPendingAmountSum += pendingAmount;  // Add pending amount to the sum
        });

        // Determine base URL dynamically
        const baseUrl = req ? `${req.protocol}://${req.get('host')}` : process.env.BASE_URL;

        // Construct the full image URL
        const patientImageUrl = patient?.photo ? `${patient.photo}` : null;

        // Prepare the response object
        const appointmentData = {
            // ...appointment.toJSON(),
            patientId: patient._id,
            firstName: patient.firstName,
            middleName: patient.middleName,
            lastName: patient.lastName,
            phoneNumber: patient.phoneNumber,
            patientImage: patientImageUrl,
            patientcode: patient.patientcode,
            totalPendingAmountSum: totalPendingAmountSum.toFixed(0)  // Add total pending amount sum to the response
        };

        return {
            success: true,
            message: "APPOINTMENT GET SUCCESSFULLY",
            appointmentData: appointmentData,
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

async function genrateSlip(patientId) {
    try {

        // const existingData = await AppointmentModel.findById(appointmentId)

        // if (!existingData) {
        //     return {
        //         message: "DATA NOT FOUND",
        //         status: 404
        //     }
        // }

        let patientData = await PatientModel.findById(patientId)
        if (!patientData) {
            patientData = await PatientDetailModel.findById(patientId);
        }
        if (!patientData) {
            return {
                message: "Patient Data Not Found",
                status: 404
            }
        }
        const finaldata = {
            firstName: patientData.firstName,
            lastName: patientData.lastName,
            doctor: patientData.doctor,
            phoneNumber: patientData.phoneNumber,
            barcode: patientData.barcode,
            area: patientData.area,
            patientcode: patientData.patientcode,
            dateOfBirth: patientData.dateOfBirth,
            fileDate: patientData.createdAt,
            gender: patientData.gender,
            referance: patientData.reference
        }
        return {
            success: true,
            message: "Slip Genrate Successfully",
            SlipData: finaldata,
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

async function dummyAppointment(patientId) {
    try {
        let patient;
        // Check if the patient exists
        patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "Patient not found",
                status: 404,
            };
        }
        const realappointmentData = await AppointmentModel.findOne({ patientId: patient._id, isDummy: false });
        const dummyAppointmentData = await AppointmentModel.findOne({ patientId: patient._id, isDummy: true });
        // Check if a non-dummy appointment already exists for the patient
        if (!realappointmentData && !dummyAppointmentData) {
            const dummyAppointment = {
                patientId: patient._id,
                firstName: patient.firstName,
                middleName: patient.middleName,
                lastName: patient.lastName,
                phoneNumber: patient.phoneNumber,
                dateOfAppointment: new Date().toISOString(),
                issue: ["Dummy Issue"],
                isDummy: true, // Mark this appointment as dummy
            }
            const newAppointment = new AppointmentModel(dummyAppointment);
            // Save the dummy appointment to the database
            await newAppointment.save();
            return {
                success: true,
                message: "Dummy appointment created successfully",
                appointment: newAppointment,
                status: 200,
            };
        }
        return {
            success: true,
            message: realappointmentData ? "Real appointment exists" : "Dummy appointment exists",
            appointment: realappointmentData || dummyAppointmentData,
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

module.exports = { processLeadsForPage, registerPatient, upadtePatient, deletePatient, getPatientAllData, verifyOtp, getAllPatientExport, getAllPatient, updateCheck, getPatientById, searchPatient, searchPatientExport, getAllPatientForDropDown, getPatientByBarcode, searchPatientForDropDown, getPatientAppointments, getPatientFeedback, dateWiseFollowupDate, getcallLogHistory, dateWisePatients, dateWisePatientsExports, selfRegistration, getAllFollowupDate, getClinicalById, genrateSlip, dummyAppointment }