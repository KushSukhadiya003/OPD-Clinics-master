const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    followUpAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    followUp: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const followUpModel = mongoose.model('Patientfollowup', followUpSchema);

module.exports = followUpModel;
