const mongoose = require('mongoose')

const adviceSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    // address: {
    //     type: String,
    //     required: true,
    // },
    adviceAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    advice: {
        type: String,
        required: true,
    },

}, { timestamps: true });

const adviceModel = mongoose.model('patientadvice', adviceSchema);

module.exports = adviceModel;