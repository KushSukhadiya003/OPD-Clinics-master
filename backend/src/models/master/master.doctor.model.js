const mongoose = require('mongoose');
require('dotenv').config();

const DoctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true
    },
    mobilenumber: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    clinicsName: {
        type: String,
        required: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Doctor', DoctorSchema);

module.exports = newFileModel;

