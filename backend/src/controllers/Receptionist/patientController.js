const PatientService = require('../../services/Receptionist/patientService');
const bwipjs = require('bwip-js');
const fs = require('fs');
const path = require('path');
const PatientModel = require('../../models/Receptionist/patientModel');
const { combineDateAndTime } = require('../../helper/combineDateAndTime');
const AuthModel = require('../../models/auth/authModel');
const jwt = require('jsonwebtoken');
const XLSX = require("xlsx");
const referralDetail = require('../../models/master/master.referral.model');
const axios = require('axios');

// =========== Register New Patient ===========
exports.registerPatient = async (req, res) => {
    let {
        firstName, middleName, lastName, gender, dateOfBirth, nationality, country, state, city, area, address, pincode, phoneNumber,
        email, occupation, bloodGroup, branch, leadReceived, problem, leadStatus, leadFrom, campaign, reference, remark, nextFollowUpDate, from,
        to, doctorName, createdBy, counselorAssign, leadFollowUpRemark, doctorEmail, referralCode, salutation, age, district, panNo, aadharNo, language, religion
    } = req.body;

    const photo = req.file ? req.file.path : ''; // Cloudinary URL
    from = combineDateAndTime(from);
    to = combineDateAndTime(to);

    let creference = [];
    let ccampaign = [];

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is required",
        });
    }

    try {
        // Check for missing fields
        if (!firstName || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: "PLEASE PROVIDE ALL REQUIRED DATA!",
            });
        }

        if (reference) {
            try {
                creference = JSON.parse(reference);
            } catch (error) {
                console.log(error);
                return null;
            }
        }

        if (campaign) {
            try {
                ccampaign = JSON.parse(campaign);
            } catch (error) {
                console.log(error);
                return null;
            }
        }

        const tokenData = await AuthModel.findOne({ token: token });

        console.log("tokenData", tokenData, token);

        const existingPatient = await PatientModel.findOne({
            phoneNumber,
            leadFrom  // This is the form name (e.g., "Sculpt Skin Care")
        });

        if (existingPatient) {
            return res.status(409).json({
                success: false,
                message: "PATIENT ALREADY REGISTERED FOR THIS FORM!",
            });
        }

        const generateSixDigitNumber = () => {
            return Math.floor(100000 + Math.random() * 9000).toString();
        };

        const caseNo = generateSixDigitNumber()


        // Generate unique 4-digit patient code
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

        const referredByUser = referralCode ? await PatientModel.findOne({ referralCode }) : null;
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
        const referralCodeGenrate = await generateUniqueReferralCode();


        const pdata = {
            firstName, middleName, lastName, gender, dateOfBirth, nationality, country, state, city, area, address, pincode, phoneNumber,
            email, occupation, bloodGroup, photo, branch, leadReceived, problem, leadStatus, leadFrom, campaign: ccampaign, reference: creference,
            remark, nextFollowUpDate, from, to, doctorName, counselorAssign, leadFollowUpRemark, createdBy, patientcode: uniqueCode,
            referralCode: referralCodeGenrate,
            referredBy: referredByUser ? referredByUser._id : null,
            discountPercentage: referredByUser ? 30 : 0,
            leadGenratedBy: tokenData._id, doctorEmail, salutation, age, district, panNo, aadharNo, language, religion, caseNo
        };

        // Save patient data to database
        const result = await PatientService.registerPatient(pdata);

        if (referredByUser && result.status === 201) {
            await referredByUser.save();
            const referralDetails = {
                referralCode,
                referralPerson: referredByUser._id,
                referredPerson: result.patient._id, // Assuming `result.data` contains the newly created patient
                coins: 50,
                discount: 30,
            };

            await referralDetail.create(referralDetails);
        }

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== processLeads With FaceBook Lead Forms ===========

exports.verifyWebhook = (req, res) => {
    const VERIFY_TOKEN = 'sculptskincareforfacebookleads';
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    console.log('Mode:', mode);
    console.log('Token:', token);
    console.log('Verify Token:', VERIFY_TOKEN);

    if (mode && token === VERIFY_TOKEN) {
        console.log('Webhook Verified');
        return res.status(200).send(challenge);
    } else {
        return res.status(403).json({ message: 'Verification failed' });
    }
};

exports.receiveLead = async (req, res) => {
    console.log('Received Facebook Lead:', JSON.stringify(req.body, null, 2));

    if (!req.body.entry) {
        return res.status(400).json({ message: "Invalid Data" });
    }

    for (const entry of req.body.entry) {
        for (const change of entry.changes) {
            if (change.field === "leadgen") {
                const leadId = change.value.leadgen_id;
                const pageId = change.value.page_id;
                const formId = change.value.form_id;

                try {
                    const pageAccessToken = "EAAYaijBR3c8BO1HZCeznp5BbZAIZAkbNvE4dLWodzw3QIyxPs4XqBDPWh0QRYXqOZAm29FC8kyF4eXt41aoU9CnIpe8TGcZA3Y3Tfgc6USSozlKLaFAJ2HYrxXVycdNdzE2PDd5gmBoBOB3hBMkIRqA6ty3UFv8zZAHPRuPZBmcX5rVhJcJEvf5CakBqr2BD1oIhxphi1d9o8XyqRKlNCGzKZAX7"; // Retrieve from your config

                    // Fetch Lead Data
                    const leadDataUrl = `https://graph.facebook.com/v19.0/${leadId}?access_token=${pageAccessToken}`;
                    const { data } = await axios.get(leadDataUrl);

                    // Fetch Form Name using form_id
                    const formDataUrl = `https://graph.facebook.com/v19.0/${formId}?fields=name&access_token=${pageAccessToken}`;
                    const formResponse = await axios.get(formDataUrl);
                    const formName = formResponse.data.name || "Facebook Lead Form";

                    console.log("Lead Data:", data);
                    console.log("Form Name:", formName);

                    const extractedData = mapFacebookLeadToCRM(data, formName);
                    await PatientService.registerPatient(extractedData);

                    return res.status(200).json({ message: "Lead processed successfully" });
                } catch (error) {
                    console.error("Error fetching lead data:", error);
                    return res.status(500).json({ message: "Error processing lead" });
                }
            }
        }
    }
    res.sendStatus(200);
};

function mapFacebookLeadToCRM(fbData, formName) {
    let phoneNumber = '';
    let email = '';
    let firstName = '';
    let lastName = '';
    let leadStatus = 'new';

    fbData.field_data.forEach(field => {
        if (field.name === 'phone_number') phoneNumber = field.values[0];
        if (field.name === 'email') email = field.values[0];
        if (field.name === 'full_name') {
            const nameParts = field.values[0].split(" ");
            firstName = nameParts[0] || '';
            lastName = nameParts.slice(1).join(" ") || '';
        }
    });

    console.log("fbData", fbData);

    return {
        firstName,
        lastName,
        phoneNumber,
        email,
        leadFrom: formName,  // Store Form Name as Lead Source
        campaign: fbData.form_id,
        createdBy: "Facebook Auto",
        leadStatus
    };
}

// ========== Update Patient ==========
exports.upadtePatient = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        let {
            patientId, firstName, middleName, lastName, gender, dateOfBirth, nationality, country, state, city, area, address, pincode,
            phoneNumber, email, occupation, bloodGroup, branch, leadReceived, problem, leadStatus, leadFrom, campaign, reference, remark,
            nextFollowUpDate, from, to, doctorName, counselorAssign, leadFollowUpRemark, doctorEmail, salutation, age, district, panNo, aadharNo, language, religion
        } = req.body;


        const photo = req.file ? req.file.path : '';
        from = combineDateAndTime(from);
        to = combineDateAndTime(to);

        let creference = [];
        let ccampaign = [];

        if (reference) {
            try {
                creference = JSON.parse(reference);
            } catch (error) {
                return null
            }
        }

        if (campaign) {
            try {
                ccampaign = JSON.parse(campaign);
            } catch (error) {
                return null
            }
        }

        const tempPatientData = {
            token, patientId, firstName, middleName, lastName, gender, dateOfBirth, nationality, country, state, city, area, address, pincode,
            phoneNumber, email, occupation, bloodGroup, photo, branch, leadReceived, problem, leadStatus, leadFrom, campaign: ccampaign,
            reference: creference, remark, nextFollowUpDate, from, to, doctorName, counselorAssign, leadFollowUpRemark, doctorEmail, salutation, age, district, panNo, aadharNo, language, religion
        };
        console.log('tempPatientData', tempPatientData)
        // Update patient data in the database
        const result = await PatientService.upadtePatient(tempPatientData);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Delete Patient otp send ==========
exports.deletePatient = async (req, res) => {
    const { patientIds } = req.body;

    if (!Array.isArray(patientIds) || patientIds.length === 0) {
        return res.status(400).json({
            success: false,
            message: "No patient IDs provided.",
            status: 400
        });
    }

    try {
        const result = await PatientService.deletePatient(patientIds);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//============ Verify otp for delete user ==================
exports.verifyOtp = async (req, res) => {
    const { patientIds, otp } = req.body;

    if (!Array.isArray(patientIds) || patientIds.length === 0 || !otp) {
        return res.status(400).json({
            success: false,
            message: "Patient IDs or OTP not provided.",
            status: 400
        });
    }

    try {
        const result = await PatientService.verifyOtp(patientIds, otp);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Patient ==========
exports.getAllPatient = async (req, res) => {
    console.log("this from mmmmmmmmm")
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        // const status = req.query.status;

        const result = await PatientService.getAllPatient(page, limit);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Patient For Drop Down ==========
exports.getAllPatientForDropDown = async (req, res) => {
    try {

        const result = await PatientService.getAllPatientForDropDown();

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Patient and Export to Excel ==========
exports.getAllPatientExport = async (req, res) => {
    try {

        const result = await PatientService.getAllPatientExport();

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


//============ update checked patient ==============
exports.updateCheck = async (req, res) => {
    const { isChecked } = req.body;
    const { patientId } = req.params;
    try {
        const result = await PatientService.updateCheck(patientId, isChecked);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ========== Get Patient By Id ==========
exports.getPatientById = async (req, res) => {

    const { patientId } = req.params;

    try {
        const result = await PatientService.getPatientById(patientId);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Search All Patient ==========
exports.searchPatient = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const { startDate, endDate, status } = req.query;

        const result = await PatientService.searchPatient(page, limit, searchQuery, startDate, endDate, status);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//=========== Exal Download With Filter ===========
exports.searchPatientExport = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const { startDate, endDate, status } = req.query;

        const result = await PatientService.searchPatientExport(searchQuery, startDate, endDate, status);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


// ========== Search All Patient For Drop Down ==========
exports.searchPatientForDropDown = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';

        const result = await PatientService.searchPatientForDropDown(searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get Patient By barcode ==========
exports.getPatientByBarcode = async (req, res) => {
    try {
        const { barcode } = req.body;

        const result = await PatientService.getPatientByBarcode(barcode);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ========== GET ALL PATIENT DATA ==========
exports.getPatientAllData = async (req, res) => {
    try {
        const patientId = req.params.id;

        const result = await PatientService.getPatientAllData(patientId);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}



// ========== GET ALL APPOINTMENTS FOR A PATIENT ==========
exports.getPatientAppointments = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await PatientService.getPatientAppointments(patientId, page, limit);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== GET ALL FEEDBACKS FOR A PATIENT ==========
exports.getPatientFeedback = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await PatientService.getPatientFeedback(patientId, page, limit);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =============== Date wise follow up date ===================
exports.dateWiseFollowupDate = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const { date, searchQuery } = req.query;

        const result = await PatientService.dateWiseFollowupDate(date, page, limit, searchQuery);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


// =============== GetAll FollowupDate ===================
exports.getAllFollowupDate = async (req, res) => {
    try {

        const result = await PatientService.getAllFollowupDate();

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getcallLogHistory = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const patientId = req.params.id;
        const result = await PatientService.getcallLogHistory(patientId, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.dateWisePatients = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const { createdAt, startDate, endDate } = req.body;
        const result = await PatientService.dateWisePatients(createdAt, startDate, endDate, searchQuery, page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//=========== Date wise patients export ===========
exports.dateWisePatientsExports = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const { createdAt, startDate, endDate } = req.body;

        const result = await PatientService.dateWisePatientsExports(createdAt, startDate, endDate, searchQuery);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


exports.selfRegistration = async (req, res) => {
    try {
        // Extract data from the request body
        const { firstName, lastName, email, gender, phoneNumber, problem, dateOfBirth, type, studentDetails } = req.body;

        const imageUrl = req.file ? req.file.path : undefined;


        const studentDetailsData = {
            universityName: studentDetails.universityName,
            standard: studentDetails.standard,
            idCardImage: imageUrl, // Save the image URL here
        }

        // Call the selfRegistration service function and pass necessary data
        const result = await PatientService.selfRegistration(firstName, lastName, email, gender, phoneNumber, problem, dateOfBirth, type, studentDetailsData);

        // Return the response from the service
        return res.status(result.status).json(result);
    } catch (error) {
        console.error("Error in selfRegistration controller:", error.message, error.stack);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.uploadBulkPatientData = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required",
            });
        }
        const tokenData = await AuthModel.findOne({ token: token });


        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded",
                success: false,
            });
        }

        // PatientModel
        const bulkUploadFile = req.file.path;
        const workbook = XLSX.readFile(bulkUploadFile);
        const sheetName = workbook.SheetNames[0]; // Get the first sheet
        const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]); // Convert sheet to JSON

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

        const dataWithUniqueCodes = await Promise.all(
            sheetData.map(async (record) => {
                const uniqueCode = await generateUniqueCode();
                return { ...record, patientcode: uniqueCode, leadGenratedBy: tokenData._id };
            })
        );

        // Insert the data with unique patient codes
        const receptionistData = await PatientModel.insertMany(dataWithUniqueCodes);

        return res.status(200).json({
            message: "Data uploaded successfully",
            success: true,
            data: receptionistData,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Error In UploadBulkPatientData",
            success: false,
        });
    }
}

exports.getClinicalById = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const result = await PatientService.getClinicalById(
            patientId,
            req
        );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.genrateSlip = async (req, res) => {
    try {
        const patientId = req.params.id;
        const result = await PatientService.genrateSlip(patientId);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.dummyAppointment = async (req, res) => {
    try {
        const patientId = req.params.id;

        const result = await PatientService.dummyAppointment(patientId);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}