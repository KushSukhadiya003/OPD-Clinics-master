const beforeAfterImgServices  = require('../../services/Clinical/beforeAfterImgServices');

exports.addImages  = async (req, res) => {
    try {
        const { patientId, treatmentType, privateImages, date } = req.body;
        const files = req.files;
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"
    
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const result = await beforeAfterImgServices.addImagesService(patientId, token, treatmentType, privateImages, date,files);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error("Error in addImagesController:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}


