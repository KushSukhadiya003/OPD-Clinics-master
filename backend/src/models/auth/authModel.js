const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const leadStatusSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    backgroundColor: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const authSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    phoneNumber: {
        type: String,
        unique: true,
        // required:true,
    },
    type: {
        type: String,
        enum: ['Receptionist', 'Doctor', 'Therapist', 'Counselors', 'Master', 'Lead'],
    },
    branch: {
        type: String,
    },
    settings: [{
        facebookPageAccessToken: {
            type: String,
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'auth'
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        leadStatuses: [leadStatusSchema]
    }],
    password: {
        type: String,
        required: true, // Password is now required
    },
    // plainPassword: {
    //     type: String, // Plain password
    // },
    token: {
        type: String,
    },
    otp: {
        type: String,
    }
}, { timestamps: true });

// Hash password before saving
authSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        this.plainPassword = this.password; // Save plain password
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt); // Save hashed password
    }
    next();
});

// Method to compare password
authSchema.methods.comparePassword = function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

// Method to generate JWT token
authSchema.methods.generateToken = function () {
    const payload = { id: this._id, email: this.email };
    const secretKey = process.env.JSON_PRIVATE_KEY;
    this.token = jwt.sign(payload, secretKey);
};

const AuthModel = mongoose.model('auth', authSchema);

module.exports = AuthModel;