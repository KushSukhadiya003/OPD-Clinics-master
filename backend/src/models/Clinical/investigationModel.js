const mongoose = require('mongoose');

const investigationSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    investigationAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    investigation: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const investigationModel = mongoose.model('Patientinvestigation', investigationSchema);

module.exports = investigationModel;
