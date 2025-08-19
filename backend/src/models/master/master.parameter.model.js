const mongoose = require('mongoose');
require('dotenv').config();

const parameterSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    unit: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const parameterModel = mongoose.model('Parametermaster', parameterSchema);

module.exports = parameterModel;
