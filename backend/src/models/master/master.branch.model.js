const mongoose = require('mongoose');
require('dotenv').config();

const branchSchema = new mongoose.Schema({
    branchName: {
        type: String,
        required: true,
    },
    branchLocation: {
        type: String,
        required: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Bracnh', branchSchema);

module.exports = newFileModel;

