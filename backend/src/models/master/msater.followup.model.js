const mongoose = require('mongoose');
require('dotenv').config();

const followupSchema = new mongoose.Schema({
    followup: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const followupModel = mongoose.model('Followup', followupSchema);

module.exports = followupModel;
