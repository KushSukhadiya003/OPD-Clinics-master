const mongoose = require('mongoose')

const treatmentSchema = new mongoose.Schema({
    patientId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    },
    treatmentAddedBy: {
        type:String
    },
    treatmentName: {
        type: String,
        required: true
        },
},{ timestamps: true });

const treatmentModel = mongoose.model('Treatment',treatmentSchema);

module.exports = treatmentModel;