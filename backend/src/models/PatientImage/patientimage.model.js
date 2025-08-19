const mongoose = require('mongoose');
const { Schema } = mongoose;

const imageSchema = new Schema({
    // date: { type: Date, required: false },
    // time: { type: String, required: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // leftSidePhoto: { type: String },  // Cloudinary URL
    // rightSidePhoto: { type: String }, // Cloudinary URL
    // centerSidePhoto: { type: String }, // Cloudinary URL
    // otherPhotos: [{ type: String }],  // Multiple Cloudinary URLs
    leftSidePhoto: {
        url: { type: String },  // Cloudinary URL
        hide: { type: Boolean, default: true } // false -> hide, true -> show
    },
    rightSidePhoto: {
        url: { type: String },  // Cloudinary URL
        hide: { type: Boolean, default: true } // false -> hide, true -> show
    },
    centerSidePhoto: {
        url: { type: String },  // Cloudinary URL
        hide: { type: Boolean, default: true } // false -> hide, true -> show
    },
    otherPhotos: [{
        url: { type: String },  // Multiple Cloudinary URLs
        hide: { type: Boolean, default: true } // false -> hide, true -> show
    }],
    patientImageAddedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // hide: { type: Boolean, default: false }, // 1 -> hide, 0 -> show
}, { timestamps: true });

module.exports = mongoose.model('PatientImage', imageSchema);
