const mongoose = require('mongoose');

// Schema for Referral Config
const referralConfigSchema = new mongoose.Schema({
    discountPercentage: {
        type: Number,
        required: true,
        min: 0, // Ensure it's a positive value
        max: 100, // Maximum discount is 100%
    },
    coins: {
        type: Number,
        required: true,
        min: 0, // Ensure it's a positive value
    },
}, { timestamps: true });

const ReferralConfig = mongoose.model('ReferralConfig', referralConfigSchema);

module.exports = ReferralConfig;
