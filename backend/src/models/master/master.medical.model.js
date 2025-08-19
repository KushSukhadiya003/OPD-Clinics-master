const mongoose = require('mongoose');
require('dotenv').config();

const medicalSchema = new mongoose.Schema({
    medicinename: {
        type: String,
        required: true,
        index: true
    },
    dose: {
        type: String,
        required: true
    },
    qty: {
        type: String,
        required: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Medical', medicalSchema);

module.exports = newFileModel;

