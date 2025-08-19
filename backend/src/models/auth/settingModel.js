const mongoose = require('mongoose');
require('dotenv').config();

const leadStatusSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    backgroundColor: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const whatsappMessageSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const SettingSchema = new mongoose.Schema({
    facebookPageAccessToken: {
        type: String,
    },
    logo: {
        type: String,
    },
    companyName: String,     
    companyAddress: String,
    companyPhone: String,
    companyWebsite: String,          
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    leadStatuses: [leadStatusSchema],
    whatsappMessages: [whatsappMessageSchema]
}, { timestamps: true });

const SettingModel = mongoose.model('Setting', SettingSchema);

module.exports = SettingModel;
