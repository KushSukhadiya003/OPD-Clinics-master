const crypto = require('crypto');
const UserModel = require('./src/models/user/userModel');
const B2BModel = require('./src/models/admin/B2bModel');

async function updateReferralCodes() {
    try {
        // Ensure unique index on referralCode field
        await UserModel.ensureIndexes({ referralCode: 1 }, { unique: true });

        let updatedCount = 0;

        // Find documents without referralCode
        const docsToUpdate = await UserModel.find({ referralCode: { $exists: false } });

        for (let doc of docsToUpdate) {
            let referralCode;
            let attempts = 0;

            // Generate unique referralCode
            while (attempts < 5) { // Limit attempts to prevent infinite loop
                referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();

                // Check if this code already exists
                const existingDoc = await UserModel.findOne({ referralCode: referralCode });
                if (!existingDoc) {
                    break; // Exit loop if code is unique
                }

                attempts++;
            }

            // Update document with referralCode
            doc.referralCode = referralCode;

            // Validate document before saving
            try {
                await doc.validate(); // Ensure document schema validation
                await doc.save();
                updatedCount++;
            } catch (error) {
                console.error(`Validation failed for document ${doc._id}:`, error.message);
                // Handle validation errors as needed
            }
        }


    } catch (error) {
        console.error("Error updating referral codes:", error);
    }
}

// updateReferralCodes()
async function updateReferralCodesInB2b() {
    try {

        const result = await UserModel.find()
        let index = 1
        for (const oneUser of result) {
            let findData = await B2BModel.findOne({ email: oneUser.email })
            if (findData) {
                let update = await B2BModel.updateOne({ _id: findData._id }, {
                    $set: {
                        couponCode: oneUser.referralCode
                    }
                })
            } else {
                const B2bAdd = new B2BModel({
                    name: oneUser.name,
                    email: oneUser.email,
                    mobile: oneUser.mobileNumber,
                    couponCode: oneUser.referralCode,
                    type: "User",
                    off: 5,
                    codeType: 'referral'
                });

                let insert = await B2bAdd.save();
            }
            index++
        }


    } catch (error) {
        console.error("Error updating referral codes:", error);
    }
}

async function findNotAddB2BUser() {
    let findUser = await UserModel.find({})

    let data = []
    for (const oneUser of findUser) {
        let findData = await B2BModel.findOne({ email: oneUser.email })
        if (!findData) {
            data.push(oneUser._id)
        }
    }
}

// Call the async function to update referral codes
// updateReferralCodesInB2b();
// findNotAddB2BUser()