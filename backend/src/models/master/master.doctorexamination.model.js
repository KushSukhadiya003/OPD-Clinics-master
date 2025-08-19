const mongoose = require('mongoose');
require('dotenv').config();

const doctorExaminationSchema = new mongoose.Schema({
    doctorExamination: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const doctorExaminationModel = mongoose.model('DoctorExamination', doctorExaminationSchema);

module.exports = doctorExaminationModel;

