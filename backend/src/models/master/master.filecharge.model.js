// models/fileCharge.model.js
const mongoose = require('mongoose');

const FileChargeSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: true,
    },
    fileCharge: {
        type: Number,
        required: true,
    }
}, { timestamps: true });

const FileChargeModel = mongoose.model('FileCharge', FileChargeSchema);

module.exports = FileChargeModel;
