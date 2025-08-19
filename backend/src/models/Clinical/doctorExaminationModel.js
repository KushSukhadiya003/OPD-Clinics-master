const mongoose = require('mongoose');

const doctorExaminationSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    doctorExaminationAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    doctorExamination: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const doctorExaminationModel = mongoose.model('PatientsExaminations', doctorExaminationSchema);

module.exports = doctorExaminationModel;
