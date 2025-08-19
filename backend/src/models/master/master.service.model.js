const mongoose = require('mongoose');
require('dotenv').config();

const serviceSchema = new mongoose.Schema({
    serviceName: {
        type: String,
        required: true,
        index: true
    },
    serviceType:{
        type: String,
        required: true,
    },
    serviceAmount: {
        type: String,
        required: true
    },
    serviceGst: {
        type: String,
    }
}, { timestamps: true });

serviceSchema.index({ serviceName: 1, seating: 1 });


const newFileModel = mongoose.model('Service', serviceSchema);

module.exports = newFileModel;

