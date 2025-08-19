const mongoose = require('mongoose');

const patientDiagnosisSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true // Faster lookups by patient
    },
    diagnosisAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true // Faster filtering by the user who added the diagnosis
    },
    diagnosisName: {
        type: String,
        required: true,
        index: true // Faster search by diagnosis name
    }
}, { timestamps: true });

// Additional compound index for common queries
patientDiagnosisSchema.index({ patientId: 1, diagnosisName: 1 }); // Optimize queries filtering by patient & diagnosis

const patientDiagnosisModel = mongoose.model('PatientDiagnosis', patientDiagnosisSchema);

module.exports = patientDiagnosisModel;
