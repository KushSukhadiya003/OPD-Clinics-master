const path = require('path');
const BeforeAfterImgModel = require('../../models/Clinical/beforeAfterImgModel');
const PatientModel = require('../../models/Receptionist/PatientDetailModel'); 
const authModel = require('../../models/auth/authModel');

// Service to handle adding images
async function addImagesService(req) {
    try {
        const { patientId, ImageAddedBy, treatmentType, privateImages, date } = req.body;
        const files = req.files; // Accessing files from multer

        if (!patientId || !ImageAddedBy || !treatmentType || !date) {
            return { success: false, code: 400, message: "Required fields missing!" };
        }

        const patientExists = await PatientModel.findById(patientId);
        if (!patientExists) {
            return { success: false, code: 404, message: "Patient not found!" };
        }

        const imageAdderExists = await authModel.findById(ImageAddedBy);
        if (!imageAdderExists) {
            return { success: false, code: 404, message: "Image adder not found!" };
        }

        let newImageData = {};
        if (treatmentType === 'FACE') {
            if (!files.LEFT || !files.CENTER || !files.RIGHT) {
                return { success: false, code: 400, message: "LEFT, CENTER, and RIGHT images are required for face treatment." };
            }

            newImageData = {
                patientId,
                ImageAddedBy,
                treatmentType,
                faceImages: {
                    LEFT: `/public/before_after_photos/${files.LEFT[0].filename}`,
                    CENTER: `/public/before_after_photos/${files.CENTER[0].filename}`,
                    RIGHT: `/public/before_after_photos/${files.RIGHT[0].filename}`,
                    OTHER: files.OTHER ? `/public/before_after_photos/${files.OTHER[0].filename}` : null,
                },
                privateImages: privateImages || false,
                date
            };
        } else if (treatmentType === 'OTHER') {
            if (!files.OTHER || files.OTHER.length === 0) {
                return { success: false, code: 400, message: "At least one image is required for other treatments." };
            }

            const otherImages = files.OTHER.map(file => `/public/before_after_photos/${file.filename}`);

            newImageData = {
                patientId,
                ImageAddedBy,
                treatmentType,
                otherTreatmentImages: otherImages,
                privateImages: privateImages || false,
                date
            };
        } else {
            return { success: false, code: 400, message: "Invalid treatment type." };
        }

        const newBeforeAfterImage = new BeforeAfterImgModel(newImageData);
        await newBeforeAfterImage.save();

        return {
            success: true,
            code: 201,
            message: "Images added successfully!",
            data: newBeforeAfterImage
        };

    } catch (error) {
        console.error("Error in addImagesService:", error);
        return { success: false, code: 500, message: "Internal Server Error" };
    }
}

module.exports = { addImagesService };
