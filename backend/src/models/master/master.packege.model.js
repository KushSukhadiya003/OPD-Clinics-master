const mongoose = require('mongoose')
require('dotenv').config();

const packageSchema = new mongoose.Schema({
    packageName: {
        type: String,
        required: true,
        index: true
    },
    services: [{
        servicesName: {
            type: String,
            required: true
        },
        seating: {
            type: String,
            required: true
        }
    }], 
    totalseating: {
    type: String,
    require: true
    }
}, { timestamps: true });

const newFileModel = mongoose.model('Package', packageSchema);
module.exports = newFileModel;
