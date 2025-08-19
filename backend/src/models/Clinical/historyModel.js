const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    historyAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    history: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const historyModel = mongoose.model('Patienthistory', historySchema);

module.exports = historyModel;
