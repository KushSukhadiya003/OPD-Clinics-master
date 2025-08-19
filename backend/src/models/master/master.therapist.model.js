const mongoose = require('mongoose');
require('dotenv').config();

const therapistSchema = new mongoose.Schema({
    therapist: {
        type: String,
        required: true,
    },
    descraption: {
        type: String,
        required: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Therapist', therapistSchema);

module.exports = newFileModel;

