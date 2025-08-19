const mongoose = require('mongoose');

const beforeAfterImgSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    ImageAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        required: true
    },
    treatmentType: {
        type: String,
        enum: ['FACE', 'OTHER'],
        required: true
    },
    faceImages: {
        LEFT: { type: String },
        CENTER: { type: String },
        RIGHT: { type: String },
        OTHER: { type: String }
    },
    otherTreatmentImages: [
        { type: String }
    ],
    privateImages: {
        type: Boolean,
        default: false
    },
    date: {
        type: Date,
        required: true
    }
}, { timestamps: true });

const BeforeAfterImgModel = mongoose.model('BeforeAfterImg', beforeAfterImgSchema);

module.exports = BeforeAfterImgModel;
