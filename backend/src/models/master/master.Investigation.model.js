const mongoose = require('mongoose');
require('dotenv').config();

const investigationSchema = new mongoose.Schema({
    investigation: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const investigationModel = mongoose.model('Investigation', investigationSchema);

module.exports = investigationModel;
