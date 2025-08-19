const mongoose = require('mongoose');

// Schema for Referral Config
const referralDetail = new mongoose.Schema({
    referralCode: {
        type: Number,
        required: true,
    },
    referralPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient', // Reference to the user who referred
        required: true,
    },
    referredPerson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient', // Reference to the user who was referred
    },
    coins: {
        type: Number,
        required: true,
        min: 0, // Ensure it's a positive value
    },
    discount: {
        type: Number,
        default: 0, // Discount percentage offered to the referred person
    },
}, { timestamps: true });

const ReferralConfig = mongoose.model('referralDetail', referralDetail);

module.exports = ReferralConfig;
