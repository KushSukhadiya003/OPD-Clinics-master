const mongoose = require('mongoose');
require('dotenv').config();

const diagnosisSchema = new mongoose.Schema({
    diagnosis: {
        type: String,
        required: true,
        index: true
    }
}, { timestamps: true });

const diagnosisModel = mongoose.model('Diagnosis', diagnosisSchema);

module.exports = diagnosisModel;

