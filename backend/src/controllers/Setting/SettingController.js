const SettingService = require("../../services/Setting/SettingService");
const multer = require("multer");
const path = require("path");

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, "logo-" + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
      return cb(new Error("Only image files are allowed!"), false);
    }
    cb(null, true);
  },
}).single("logo");

// exports.updateSetting = async (req, res) => {
//   try {
//     const authHeader = req.headers["authorization"];
//     const token = authHeader && authHeader.split(" ")[1];
//     if (!token) {
//       return res
//         .status(401)
//         .json({ message: "Token is required", success: false });
//     }

//     let { facebookPageAccessToken } = req.body;
//     let logo = req.file ? req.file.path : "";
//     const tempSettingData = {
//       token,
//       facebookPageAccessToken,
//       logo: logo,
//     };

//     const result = await SettingService.updateSetting(tempSettingData);
//     return res.status(result.status).json(result);
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       message: "Internal Server Error",
//       success: false,
//     });
//   }
// };


exports.updateSetting = async (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }

    const {
      facebookPageAccessToken,
      companyName,
      companyAddress,
      companyPhone,
      companyWebsite
    } = req.body;
    const logo = req.file ? req.file.path : "";

    const tempSettingData = {
      token,
      facebookPageAccessToken,
      logo,
      companyName,
      companyAddress,
      companyPhone,
      companyWebsite
    };

    const result = await SettingService.updateSetting(tempSettingData);

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};


exports.getSetting = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token is required", success: false });
  }

  const result = await SettingService.getSetting(token);
  return res.status(result.status).json(result);
};

exports.addLeadStatus = async (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "Token is required", success: false });
    }

    let { title, backgroundColor } = req.body;

    if (!title || !backgroundColor) {
      return res
        .status(400)
        .json({
          message: "Title and Background Color are required",
          success: false,
        });
    }

    const tempLeadStatusData = {
      token,
      title,
      backgroundColor,
    };

    const result = await SettingService.addLeadStatus(tempLeadStatusData);

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

exports.getLeadStatuses = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token is required", success: false });
  }

  const result = await SettingService.getLeadStatuses(token);
  return res.status(result.status).json(result);
};

exports.getLeadStatusesWithPagination = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token is required", success: false });
  }

  // Default pagination values
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const result = await SettingService.getLeadStatusesWithPagination(
    token,
    page,
    limit
  );
  return res.status(result.status).json(result);
};

exports.updateLeadStatus = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const { leadStatusId } = req.params;
  const updatedData = req.body;

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token is required", success: false });
  }

  const result = await SettingService.updateLeadStatus(
    token,
    leadStatusId,
    updatedData
  );
  return res.status(result.status).json(result);
};

exports.deleteLeadStatus = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const { leadStatusId } = req.params;

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token is required", success: false });
  }

  const result = await SettingService.deleteLeadStatus(token, leadStatusId);
  return res.status(result.status).json(result);
};

exports.registerWhatsappMessage = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const result = await SettingService.registerWhatsappMessage(token, req.body);
  return res.status(result.status).json(result);
};

exports.getAllWhatsappMessages = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const result = await SettingService.getAllWhatsappMessages(
    token,
    page,
    limit
  );
  return res.status(result.status).json(result);
};

exports.getAllMessages = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];

  const result = await SettingService.getAllMessages(token);
  return res.status(result.status).json(result);
};

exports.getWhatsappMessageById = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const result = await SettingService.getWhatsappMessageById(
    token,
    req.params.messageId
  );
  return res.status(result.status).json(result);
};

exports.deleteWhatsappMessage = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const result = await SettingService.deleteWhatsappMessage(
    token,
    req.params.messageId
  );
  return res.status(result.status).json(result);
};

exports.updateWhatsappMessage = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const result = await SettingService.updateWhatsappMessage(
    token,
    req.params.messageId,
    req.body
  );
  return res.status(result.status).json(result);
};
