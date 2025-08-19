const mongoose = require('mongoose');
const { Schema } = mongoose;

const ReceiptSchema = new Schema({
    receiptNo: {
        type: Number,
        required: true,
    },
    amountReceived: {
        type: Number,
        required: true,
    },
    receiptDate: {
        type: Date,
        required: true,
    },
    paymentMode: {
        type: String,
        required: true,
    },
    detail: {
        type: String,
        required: false,
    },
}, {
    timestamps: true
});

const receiptModel = mongoose.model('Receipt', ReceiptSchema);
module.exports = receiptModel