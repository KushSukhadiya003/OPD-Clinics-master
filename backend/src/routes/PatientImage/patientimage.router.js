const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddelware');
const { addImageController, getImagesController, deletePatientImagesController } = require('../../controllers/PatientImage/patientimage.controller');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../../utils/cloudinaryConfig'); // Your Cloudinary config

// Cloudinary storage configuration
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'patient_images',  // Folder in your Cloudinary account
      format: file.mimetype.split('/')[1],  // Extracting format dynamically from file type
      public_id: file.originalname.split('.')[0],  // File name without extension
    };
  },
});

const upload = multer({
  storage,
  // limits: {
  //   fileSize: 10 * 1024 * 1024 // 10 MB limit per file
  // }
}).fields([
  { name: 'leftSidePhoto', maxCount: 1 },
  { name: 'rightSidePhoto', maxCount: 1 },
  { name: 'centerSidePhoto', maxCount: 1 },
  { name: 'otherPhotos', maxCount: 10 }
]);

router.post(
  '/add',
  authMiddleware,
  (req, res, next) => {
    upload(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(200).json({ message: 'One of the files is too large. Maximum is 10MB per file.' });
        }
        return res.status(400).json({ message: 'Multer error: ' + err.message });
      } else if (err) {
        return res.status(500).json({ message: 'Unknown upload error: ' + err.message });
      }

      // Check total file size
      const totalSize = Object.values(req.files).flat().reduce((sum, file) => sum + file.size, 0);
      const maxTotalSize = 10 * 1024 * 1024; // 10 MB limit for total upload size

      if (totalSize > maxTotalSize) {
        return res.status(400).json({ message: 'Total file size exceeds the limit of 10MB.' });
      }

      // Everything went fine
      next();
    });
  },
  addImageController
);

router.get('/images', authMiddleware, getImagesController);
router.post('/deleteImages/:imageId', authMiddleware, deletePatientImagesController)

module.exports = router;
