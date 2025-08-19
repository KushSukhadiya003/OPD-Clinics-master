const mongoose = require('mongoose')

const treatmentinfoSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        index: true
    },
    infoAddedBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        index: true
    },
    branch: {
        type: String,
        index: true
    },
    doctor: {
        type: String,
        require: true,
        index: true
    },
    counselor: {
        type: String,
    },
    skintherapist:{
        type: String,
    },
    lasertherapist:{
        type: String,
    },
    LHRtherapist:{
        type: String,
    },
    procedure:{
        type:String,
        index: true
    },
    bodypart:{
        type:String,
    },
    skintype:{
        type:String,
    },
    machine:{
        type:String,
    },
    noOfsession:{
        type:String,
    },
    hairDensity:{
        type:String,
    },
    power:{
        type: String,
    },
    shortCount: {
        type:String,
    },
    remark:{
        type:String,
    }
}, { timestamps: true });

treatmentinfoSchema.index({ patientId: 1, doctor: 1 }); // Optimize queries filtering by patient & doctor
treatmentinfoSchema.index({ branch: 1, procedure: 1 }); // Optimize searches filtering by branch & procedure type


const treatmentinfoModel = mongoose.model('Treatmentinfo', treatmentinfoSchema);

module.exports = treatmentinfoModel;