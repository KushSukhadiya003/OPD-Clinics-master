const mongoose = require('mongoose')

const futureSuggestionSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    },
    suggestionAddedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    suggestion: {
        type: String,
        require: true
    }
}, { timestamps: true });

const futureSuggestionModel = mongoose.model('Futuresuggestion', futureSuggestionSchema);

module.exports = futureSuggestionModel;