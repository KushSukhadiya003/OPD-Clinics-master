const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    },
    feedbackeAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    feedback: {
        type: String,
        require: true
    }
}, { timestamps: true });

const feedbackModel = mongoose.model('Feedback', feedbackSchema);

module.exports = feedbackModel;