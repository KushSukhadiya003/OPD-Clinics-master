const mongoose = require('mongoose')

const parametersSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    },
    parameterAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    title: {
        type: String,
    },
    unit:{
        type:String,
    }
}, { timestamps: true });

const parametersModel = mongoose.model('Parameter', parametersSchema);

module.exports = parametersModel;