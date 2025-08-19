// models/Billing.js

const mongoose = require('mongoose');
const { Schema } = mongoose;

const BillingSchema = new Schema({
    srNo: {
        type: Number,
        required: true,
    },
    patientId: {
        type: Schema.Types.ObjectId,
        ref: 'Patient',
    },
    date: {
        type: String,
        required: true,
    },
    case: {
        type: String,
        required: true,
    },
    name: {
        type: Number,
        required: true,
    },
    refNo: {
        type: Number,
        required: true,
    },
    service: {
        type: String,
        required: true,
    },
    total: {
        type: Number,
        required: true,
    },
    discount: {
        type: Number,
        required: true,
    },
    net: {
        type: Number,
        required: true,
    },
    cbDtails: {
        type: String,
        required: false,
    },
}, {
    timestamps: true
});

const billingModel = mongoose.model('Billing', BillingSchema);
module.exports = billingModel;