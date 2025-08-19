const mongoose = require('mongoose');

const serviceItemSchema = new mongoose.Schema({
    serviceType: {
        type: String,
        required: true,
    },
    serviceName: {
        type: String,
        required: true,
    },
    serviceRate: {
        type: String,
        required: true,
    },
    serviceQty: {
        type: Number,
        required: true,
        default: 1,
    },
    serviceDiscount: {
        type: String,
        default: '0',
    },
    serviceDiscountRs: {
        type: String,
        default: '0',
    },
    serviceDiscountAmount: {
        type: String,
        default: '0',
    },
    serviceGst: {
        type: String,
        default: '0',
    },
    serviceTotal: {
        type: String,
        required: true,
    },
    serviceRemark: {
        type: String,
        default: '',
    },
});

const consultantBillingSchema = new mongoose.Schema({
    billNumber: {
        type: String,
        unique: true,
        index: true,
    },
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true,
    },
    billGenerateBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true,
    },
    type: {
        type: String,
        required: true,
        enum: ['CONSULTANT', 'FILECHARGE', 'SERVICE', 'PACKAGE'],
        index: true,
    },
    date: {
        type: Date,
        index: true,
    },
    time: {
        type: String,
        default: () => new Date().toLocaleTimeString(),
    },
    doctorName: {
        type: String,
        index: true,
    },
    totalAmount: {
        type: String,
        default: '0',
    },
    serviceData: {
        type: [serviceItemSchema],
        default: [],
    },
    packageName: {
        type: String,
        default: '',
    },
    packageServices: [{
        servicesName: {
            type: String,
            required: function () {
                return this.type === 'PACKAGE';
            },
        },
        seating: {
            type: String,
            required: function () {
                return this.type === 'PACKAGE';
            },
        },
        bookedSeating: {
            type: String,
            default: '0',
        },
        serviceRate: {
            type: String,
        },
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
        },
    }],
    packageDiscount: {
        type: String,
        default: '0',
    },
    packageDiscountRs: {
        type: String,
        default: '0',
    },
    filechargeDiscount: {
        type: String,
        default: '0',
    },
    filechargeDiscountRs: {
        type: String,
        default: '0',
    },
    consultationDiscount: {
        type: String,
        default: '0',
    },
    consultationDiscountRs: {
        type: String,
        default: '0',
    },
    totalSeating: {
        type: String,
        default: '0',
    },
    totalBookedSeating: {
        type: String,
        default: '0',
    },
    totalPendingSeating: {
        type: String,
        default: '0',
    },
    serviceDiscountAmount: {
        type: String,
        default: '0',
    },
    charges: {
        type: String,
        default: '0',
    },
    serviceRate: {
        type: String,
        default: '0',
    },
    isenabled: {
        type: Number,
        default: 0,
        index: true,
    },
}, { timestamps: true });

consultantBillingSchema.index({ patientId: 1, date: -1 });

const consultantBillingModel = mongoose.model('consultantBilling', consultantBillingSchema);

module.exports = consultantBillingModel;
