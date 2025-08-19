// models/BillMaster.js

const mongoose = require('mongoose');
const { Schema } = mongoose;

const BillMasterSchema = new Schema({
    srNo: {
        type: Number,
        required: true,
    },
    active: {
        type: Boolean,
        default: true,
    },
    billingCode: {
        type: String,
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
    },
    defaultRate: {
        type: Number,
        required: true,
    },
    rate1: {
        type: Number,
        required: false,
    },
    rate2: {
        type: Number,
        required: false,
    },
    unit: {
        type: String,
        required: true,
    },
    taxType: {
        type: String,
        enum: ['GST', 'Non-GST', 'Exempted', 'Other'],
        required: true,
    },
    GST: {
        type: Number,
        required: false,
    },
    billingGroup: {
        type: String,
        required: false,
    },
}, {
    timestamps: true
});

const billMasterModel = mongoose.model('BillMaster', BillMasterSchema);
module.exports = billMasterModel