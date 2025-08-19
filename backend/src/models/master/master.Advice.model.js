const mongoose = require('mongoose');
require('dotenv').config();

const adviceSchema = new mongoose.Schema({
    advice:{
        type: String,
        required: true,
    }
},{timestamps: true});

const adviceModel = mongoose.model('Advice', adviceSchema);

module.exports = adviceModel;