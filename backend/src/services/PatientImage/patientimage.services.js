const cloudinary = require('../../utils/cloudinaryConfig');
const PatientImage = require('../../models/PatientImage/patientimage.model');
const PatientModel = require('../../models/Receptionist/PatientDetailModel');

// Upload to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload(file.path, (error, result) => {
            if (error) {
                console.error("Cloudinary upload error:", JSON.stringify(error, null, 2)); // Log full error
                return reject(error); // Ensure we reject with the full error object
            }
            console.log("Cloudinary upload result:", JSON.stringify(result, null, 2)); // Log the result
            resolve(result.secure_url); // Return the URL
        });
    });
};

const addImage = async ({ date, time, userId, patientImageAddedBy, leftSidePhotoHide, rightSidePhotoHide, centerSidePhotoHide, otherPhotosHide }, files) => {
    try {
        // Check if the patient exists
        const findPatient = await PatientModel.findById(userId);
        if (!findPatient) {
            throw new Error('Patient not found');
        }

        console.log("Files being processed:", files);
        // const leftSidePhoto = files?.leftSidePhoto ? await uploadToCloudinary(files.leftSidePhoto[0]) : null;
        // const rightSidePhoto = files?.rightSidePhoto ? await uploadToCloudinary(files.rightSidePhoto[0]) : null;
        // const centerSidePhoto = files?.centerSidePhoto ? await uploadToCloudinary(files.centerSidePhoto[0]) : null;

        const leftSidePhoto = files?.leftSidePhoto ? {
            url: await uploadToCloudinary(files.leftSidePhoto[0]),
            hide: leftSidePhotoHide
        } : null;

        const rightSidePhoto = files?.rightSidePhoto ? {
            url: await uploadToCloudinary(files.rightSidePhoto[0]),
            hide: rightSidePhotoHide
        } : null;

        const centerSidePhoto = files?.centerSidePhoto ? {
            url: await uploadToCloudinary(files.centerSidePhoto[0]),
            hide: centerSidePhotoHide
        } : null;

        const otherPhotos = files?.otherPhotos ? await Promise.all(
            files.otherPhotos.map(async (file, index) => ({
                url: await uploadToCloudinary(file), // Now awaited correctly
                hide: otherPhotosHide[index] === 'true'
            }))
        ) : [];

        // const otherPhotos = files?.otherPhotos ? await Promise.all(
        //     files.otherPhotos.map(file => uploadToCloudinary(file))
        // ) : [];

        const newImage = new PatientImage({
            date,
            time,
            userId,
            leftSidePhoto,
            rightSidePhoto,
            centerSidePhoto,
            otherPhotos,
            patientImageAddedBy,
            // hide
        });

        // Save the new image record
        const savedImageData = await newImage.save();

        return {
            success: true,
            message: "Image added successfully!",
            imagedata: savedImageData,
        };

    } catch (error) {
        console.error('Error in addImage:', error);
        throw new Error(error.message || 'An error occurred while adding the image');
    }
};

const getImagesByUserId = async (userId) => {
    try {
        const patientImages = await PatientImage.find({ userId });

        if (!patientImages || patientImages.length === 0) {
            throw new Error('No images found for this user');
        }

        return patientImages;

    } catch (error) {
        throw new Error(error.message || 'Error fetching images');
    }
};

const deletePatientImages = async (imageId, otherPhotoId) => {
    try {
        const patientImagesData = await PatientImage.findById(imageId);
        if (!patientImagesData) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        if (!otherPhotoId) {
            await PatientImage.findByIdAndDelete(imageId)
        } else {
            await PatientImage.findByIdAndUpdate({ _id: imageId }, {
                $pull: {
                    otherPhotos: { _id: otherPhotoId }
                }
            });
        }
        return {
            success: true,
            message: "PATIENT IMAGES DELETED SUCCESSFULLY",
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Error Delete Patient Images",
            success: false,
            status: 500,
        };
    }
}


module.exports = {
    addImage, getImagesByUserId, deletePatientImages
};