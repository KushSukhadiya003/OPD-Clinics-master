const mongoose = require('mongoose');
const bwipjs = require('bwip-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const patientSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['patient', 'student'],
        // required: true,
        index: true
    },
    firstName: {
        type: String,
        required: true,
    },
    middleName: {
        type: String,
    },
    lastName: {
        type: String,
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Transander'],
        // required: true,
    },
    dateOfBirth: {
        type: Date,
    },
    nationality: {
        type: String,
    },
    country: {
        type: String,
    },
    state: {
        type: String,
    },
    city: {
        type: String,
    },
    area: {
        type: String,
    },
    address: {
        type: String,
    },
    pincode: {
        type: String,
    },
    phoneNumber: {
        type: String,
        required: true,
        index: true
    },
    email: {
        type: String,
        index: true
    },
    occupation: {
        type: String,
    },
    bloodGroup: {
        type: String,
    },
    photo: {
        type: String,
    },
    branch: {
        type: String,
    },
    leadReceived: {
        type: String,
    },
    problem: {
        type: String,
        // required: true,
    },
    leadStatus: {
        type: String,
    },
    leadFrom: {
        type: String,
    },
    campaign: [{
        cname: {
            type: String,
        },
        description: {
            type: String,
        }
    }],
    reference: [{
        personDetail: {
            type: String,
        },
        doctorDetail: {
            type: String,
        }
    }],
    remark: {
        type: String,
    },
    nextFollowUpDate: {
        type: Date,
        index: true
    },
    from: {
        type: Date,
    },
    to: {
        type: Date,
    },
    doctorName: {
        type: String,
        index: true
    },
    doctorEmail: {
        type: String
    },
    counselorAssign: {
        type: String,
    },
    leadFollowUpRemark: {
        type: String,
    },
    createdBy: {
        type: String,
        enum: ['Receptionist', 'Doctor', 'Therapist', 'Counselors', 'Master', "Facebook Auto"],
        index: true
    },
    deleteotp: {
        type: String
    },
    isChecked: {
        type: Boolean,
        default: false
    },
    barcode: {
        type: String,
    },
    patientcode: {
        type: String,
        unique: true,
        index: true
    },
    salutation: {
        type: String,
        enum: ['mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'mx'],
        required: false,
    },
    age: {
        type: Number
    },
    caseNo: {
        type: Number
    },
    district: {
        type: String
    },
    panNo: {
        type: String
    },
    aadharNo: {
        type: String
    },
    language: {
        type: String
    },
    religion: {
        type: String
    },
    leadGenratedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true
    },
    referralCode: {
        type: String,
        unique: true, // Ensure the referral code is unique
        default: null
    },
    studentDetails: {
        universityName: {
            type: String,
            required: function () {
                return this.type === 'student';
            },
        },
        standard: {
            type: String,
            required: function () {
                return this.type === 'student';
            },
        },
        idCardImage: {
            type: String, // URL or file path of the uploaded image
        },
    },
    referredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient', // Reference to the user who referred
        default: null,
        index: true
    },
    discountPercentage: {
        type: Number,
        default: 0, // Discount applied to this user
    },
    updateHistory: [{
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'auth'
        },
        updatedRecord: Object,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }]
    // updateHistory: [{
    //     updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AuthModel' },
    //     updatedRecord: { type: Map, of: String }, // Store updated record fields
    //     previousRecord: { type: Map, of: String }, // Store previous record fields
    //     timestamp: { type: Date, default: Date.now }
    //   }]
}, { timestamps: true });

// patientSchema.pre('save', async function (next) {
//     const patient = this;

//     try {
//         // Generate a random unique 8-character alphanumeric code
//         const uniqueCode = Math.random().toString(36).substr(2, 8).toUpperCase();

//         // Generate barcode using the unique code
//         const png = await bwipjs.toBuffer({
//             bcid: 'code128',
//             text: uniqueCode, // Using the unique code
//             scale: 3,
//             height: 10,
//             includetext: true,
//             textxalign: 'center',
//         });

//         // Path to save the barcode image
//         const barcodeImagePath = path.join(__dirname, '../../public/barcodes', `${patient.phoneNumber}.png`);

//         // Save the barcode image file
//         fs.writeFileSync(barcodeImagePath, png);

//         // Store the unique code in the `barcode` field
//         patient.barcode = uniqueCode;
//         next();
//     } catch (err) {
//         console.error('Barcode generation error:', err);
//         next(err);
//     }
// });

// patientSchema.index({ phoneNumber: 1, firstName: 1, lastName: 1 });


const Patient = mongoose.model('PatientData', patientSchema);

module.exports = Patient;
