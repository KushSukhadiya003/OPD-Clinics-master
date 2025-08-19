const mongoose = require('mongoose')

const doctorRemarkSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    },
    remarkAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    remark: {
        type: String,
        require: true
    }
}, { timestamps: true });

const doctorRemarkModel = mongoose.model('Doctorremark', doctorRemarkSchema);

module.exports = doctorRemarkModel;