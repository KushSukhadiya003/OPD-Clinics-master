const mongoose = require('mongoose');
const appointmentSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true
    },
    appointmentBookedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true
    },
    firstName: {
        type: String,
        required: true
    },
    middleName: {
        type: String,
    },
    phoneNumber: {
        type: String,
        require: true,
        index: true
    },
    lastName: {
        type: String,
        required: true
    },
    dateOfAppointment: {
        type: Date,
        required: true,
        index: true
    },
    issue: {
        type: [String],
        required: true
    },
    bookingType: {
        type: String,
    },
    branch: {
        type: String,
    },
    doctor: {
        type: String,
    },
    doctorEmail: {
        type: String
    },
    reference: [{
        personDetail: {
            type: String,
        },
        doctorDetail: {
            type: String,
        }
    }],
    subReference: {
        type: String
    },
    remark: {
        type: String
    },
    notification: {
        type: [String]
    },
    deleteotp: {
        type: String
    },
    status: {
        type: String,
        enum: ['confirm', 'pending'],
        default: 'pending',
        index: true
    },
    patientType: {
        type: String,
        default: 'new'
    },
    time: {
        type: String
    },
    branchAddress:{
        type:String,
    },
    doctorBookedThis: {
        type: Boolean,
        default: false
    },
    isDummy: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });

const appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = appointment;