const mongoose = require('mongoose');
require('dotenv').config();

const problemSchema = new mongoose.Schema({
    problem: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Problem', problemSchema);

module.exports = newFileModel;

