const mongoose = require('mongoose');

// Sub-schema for the medicin array
const medicinSchema = new mongoose.Schema({
    medId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medical',
        index: true
    },
    medicinName: {
        type: String,
        required: true,
        index: true
    },
    dose: {
        type: String,
        required: true,
    },
    qty: {
        type: String,
        required: true
    },
    remark: {
        type: String
    }
}, { timestamps: true }); // Timestamps for each medicin item

// Main schema for patient medicine
const patientMedicinSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true
    },
    medicinAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true
    },
    medicin: [medicinSchema], // Use the sub-schema for the array
}, { timestamps: true }); // Timestamps for the parent document

patientMedicinSchema.index({ "medicin.medId": 1 }); // Optimize queries filtering by medicine ID
patientMedicinSchema.index({ "medicin.medicinName": 1 }); // Optimize medicine name searches


const patientMedicinModel = mongoose.model('PatientMedicin', patientMedicinSchema);

module.exports = patientMedicinModel;
