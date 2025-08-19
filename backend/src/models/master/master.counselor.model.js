const mongoose = require('mongoose');
require('dotenv').config();

const counselorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true
    },
    mobileNumber: {
        type: String,
        required: true
    },
    gender: {
        type: String,
        required: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Counselor', counselorSchema);

module.exports = newFileModel;

