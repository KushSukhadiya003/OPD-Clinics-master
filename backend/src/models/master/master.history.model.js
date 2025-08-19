const mongoose = require('mongoose');
require('dotenv').config();

const historySchema = new mongoose.Schema({
    history: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const historyModel = mongoose.model('History', historySchema);

module.exports = historyModel;
