const imageService = require('../../services/PatientImage/patientimage.services');
const PatientImage = require('../../models/PatientImage/patientimage.model');
const mongoose = require('mongoose');

exports.addImageController = async (req, res) => {
    try {
        // const { date, time, userId, hide } = req.body;
        const { userId, leftSidePhotoHide, rightSidePhotoHide, centerSidePhotoHide } = req.body;
        const patientImageAddedBy = req.user;

        console.log("Request Body:", req.body);
        console.log("Request Files:", req.files);

        // Check if files were provided
        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(400).json({ message: 'No files were uploaded.' });
        }

        const otherPhotosHide = req.body.otherPhotosHide ? JSON.parse(req.body.otherPhotosHide) : [];

        const savedImage = await imageService.addImage({
            userId, patientImageAddedBy,
            leftSidePhotoHide: leftSidePhotoHide === 'true',
            rightSidePhotoHide: rightSidePhotoHide === 'true',
            centerSidePhotoHide: centerSidePhotoHide === 'true',
            otherPhotosHide
        }, req.files);

        return res.status(201).json({
            message: 'Image added successfully',
            data: savedImage.imagedata
        });
    } catch (error) {
        console.error('Error in addImageController:', error);
        return res.status(500).json({
            message: 'Error adding image',
            error: error instanceof Error ? error.message : JSON.stringify(error)
        });
    }
};

exports.getImagesController = async (req, res) => {
    try {
        const { userId } = req.query;
        // Find images for the specified user
        const patientImages = await PatientImage.find({ userId: userId });

        if (!patientImages || patientImages.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No patientImages found for this user',
            });
        }

        // Return the found patientImages
        return res.status(200).json({
            success: true,
            message: 'patientImages retrieved successfully',
            data: patientImages
        });
    } catch (error) {
        console.error('Error fetching patientImages:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching patientImages',
            error: error.message
        });
    }
};

exports.deletePatientImagesController = async (req, res) => {
    try {
        const imageId = req.params.imageId;
        const otherPhotoId = req.body.otherPhotoId
        const result = await imageService.deletePatientImages(imageId, otherPhotoId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Error Delete Patient Images",
            success: false,
        });
    }
}

