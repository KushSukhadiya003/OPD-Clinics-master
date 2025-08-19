const mongoose = require('mongoose');

const finalBilling = new mongoose.Schema({
    billIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'billing',
        index: true 
    }],
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true
    },
    billDiscount: {
        type: String
    },
    billDiscountPercentage: {
        type: String
    },
    billRemark: {
        type: String
    },
    quantityTotalAmount: {
        type: String
    },
    totalGst: {
        type: String
    },
    totalAmount: {
        type: String,
        index: true
    },
    paidAmount: {
        type: String
    },
    otp: { 
        type: String,
    },
    otpCreatedAt: {
        type: Date,
        index: true
    },
    history:[{
        amount:{
            type: String,
        },
        remainAmount:{
            type: String,
        },
        paymentDate:{
            type: Date,
            index: true
        },
        paymentMethod:{
            type: String,
        }
    }]
}, { timestamps: true }); 

finalBilling.index({ patientId: 1, createdAt: -1 }); 

const finalbillingModel = mongoose.model('finalBilling', finalBilling);

module.exports = finalbillingModel;
 