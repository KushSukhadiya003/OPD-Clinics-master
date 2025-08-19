const mongoose = require('mongoose');
require('dotenv').config();

const complaintSchema = new mongoose.Schema({
    complaint: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const complaintModel = mongoose.model('Complaint', complaintSchema);

module.exports = complaintModel;
