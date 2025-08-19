const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
    },
    complaintAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
    },
    complaint: {
        type: String,
        required: true,
    }
}, { timestamps: true });

const complaintModel = mongoose.model('PatinetComplaint', complaintSchema);

module.exports = complaintModel;
