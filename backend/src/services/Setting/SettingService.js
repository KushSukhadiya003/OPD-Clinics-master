const SettingModel = require('../../models/auth/settingModel');
const AuthModel = require('../../models/auth/authModel');

async function updateSetting(SettingData) {
    try {
      const authModel = await AuthModel.findOne({ token: SettingData.token });
  
      if (!authModel) {
        return {
          success: false,
          message: "MASTER NOT FOUND!",
          status: 404,
        };
      }
  
      let setting = await SettingModel.findOne({ updatedBy: authModel._id });
  
      if (!setting) {
        setting = new SettingModel({
          facebookPageAccessToken: SettingData.facebookPageAccessToken,
          logo: SettingData.logo,
          companyName: SettingData.companyName,
          companyAddress: SettingData.companyAddress,
          companyPhone: SettingData.companyPhone,
          companyWebsite: SettingData.companyWebsite,
          updatedBy: authModel._id,
        });
      } else {
        if (SettingData.facebookPageAccessToken)
          setting.facebookPageAccessToken = SettingData.facebookPageAccessToken;
  
        if (SettingData.logo)
          setting.logo = SettingData.logo;
  
        if (SettingData.companyName)
          setting.companyName = SettingData.companyName;
  
        if (SettingData.companyAddress)
          setting.companyAddress = SettingData.companyAddress;
  
        if (SettingData.companyPhone)
          setting.companyPhone = SettingData.companyPhone;
  
        if (SettingData.companyWebsite)
          setting.companyWebsite = SettingData.companyWebsite;
      }
  
      setting.updatedBy = authModel._id;
      setting.timestamp = new Date();
  
      await setting.save();
  
      return {
        success: true,
        message: "Settings updated successfully",
        logo: setting.logo,
        status: 200,
      };
  
    } catch (error) {
      console.error('Error:', error);
      return {
        message: "Internal Server Error",
        success: false,
        status: 500,
      };
    }
  }
  


async function getSetting(token) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        const setting = await SettingModel.findOne();
        if (!setting) {
            return { success: false, message: "Settings not found", status: 404 };
        }

        return {
            success: true,
            leadStatuses: setting.leadStatuses || '',
            logo: setting.logo || '',
            companyName: setting.companyName || '',
            companyAddress: setting.companyAddress || '',
            companyPhone: setting.companyPhone || '',
            companyWebsite: setting.companyWebsite || '',
            status: 200,
        };

    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function addLeadStatus(leadStatusData) {
    try {
        const authModel = await AuthModel.findOne({ token: leadStatusData.token });

        if (!authModel) {
            return {
                success: false,
                message: "MASTER NOT FOUND!",
                status: 404,
            };
        }

        let setting = await SettingModel.findOne();

        if (!setting) {
            setting = new SettingModel({
                updatedBy: authModel._id,
            });
        }

        // Check if lead status already exists
        const isDuplicate = setting.leadStatuses.some(
            (status) => status.title.toLowerCase() === leadStatusData.title.toLowerCase()
        );

        if (isDuplicate) {
            return {
                success: false,
                message: "Lead Status already exists",
                status: 400,
            };
        }

        // Add new lead status
        const newLeadStatus = {
            title: leadStatusData.title,
            backgroundColor: leadStatusData.backgroundColor,
        };
        setting.leadStatuses.push(newLeadStatus);

        await setting.save();

        return {
            success: true,
            message: "Lead Status added successfully",
            leadStatuses: setting.leadStatuses,
            status: 201,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function getLeadStatuses(token) {
    try {
        const authModel = await AuthModel.findOne({ token });

        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        const setting = await SettingModel.find();

        if (!setting) {
            return { success: false, message: "Settings not found", status: 404 };
        }

        return {
            success: true,
            leadStatuses: setting.leadStatuses || [],
            status: 200,
        };

    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function getLeadStatusesWithPagination(token, page, limit) {
    try {
        const authModel = await AuthModel.findOne({ token });

        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        const setting = await SettingModel.findOne({ updatedBy: authModel._id });

        if (!setting) {
            return { success: false, message: "Settings not found", status: 404 };
        }

        let leadStatuses = setting.leadStatuses || [];

        // Pagination Logic
        const total = leadStatuses.length;
        const totalPages = Math.ceil(total / limit);
        const paginatedLeadStatuses = leadStatuses.slice((page - 1) * limit, page * limit);

        return {
            success: true,
            message: "Lead statuses retrieved successfully",
            leadStatuses: paginatedLeadStatuses,
            totalLeadStatuses: total,
            totalPages: totalPages,
            currentPage: page,
            status: 200,
        };

    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function updateLeadStatus(token, leadStatusId, updatedData) {
    try {
        const authModel = await AuthModel.findOne({ token });

        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        const setting = await SettingModel.findOne({ updatedBy: authModel._id });

        if (!setting) {
            return { success: false, message: "Settings not found", status: 404 };
        }

        const leadStatuses = setting.leadStatuses;
        const statusIndex = leadStatuses.findIndex((status) => status._id.toString() === leadStatusId);

        if (statusIndex === -1) {
            return { success: false, message: "Lead Status not found", status: 404 };
        }

        // Update the lead status
        leadStatuses[statusIndex].title = updatedData.title || leadStatuses[statusIndex].title;
        leadStatuses[statusIndex].backgroundColor = updatedData.backgroundColor || leadStatuses[statusIndex].backgroundColor;

        await setting.save();
        return { success: true, message: "Lead Status updated successfully", leadStatuses, status: 200 };

    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function deleteLeadStatus(token, leadStatusId) {
    try {
        const authModel = await AuthModel.findOne({ token });

        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        const setting = await SettingModel.findOne({ updatedBy: authModel._id });

        if (!setting) {
            return { success: false, message: "Settings not found", status: 404 };
        }

        setting.leadStatuses = setting.leadStatuses.filter(
            (status) => status._id.toString() !== leadStatusId
        );

        await setting.save();
        return { success: true, message: "Lead Status deleted successfully", leadStatuses: setting.leadStatuses, status: 200 };

    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function registerWhatsappMessage(token, messageData) {
    try {
        const authModel = await AuthModel.findOne({ token });

        if (!authModel) {
            return { success: false, message: "MASTER NOT FOUND!", status: 404 };
        }

        // ✅ First, find any existing Setting document
        let setting = await SettingModel.findOne();

        // ❌ If none exists, create a new one
        if (!setting) {
            setting = new SettingModel({ updatedBy: authModel._id, whatsappMessages: [] });
        }

        // ✅ Push new message to whatsappMessages array
        setting.whatsappMessages.push(messageData);
        setting.updatedBy = authModel._id; // optional: update latest editor
        await setting.save();

        return {
            success: true,
            message: "Message added successfully",
            data: setting.whatsappMessages,
            status: 200
        };

    } catch (error) {
        console.error("Error adding WhatsApp message:", error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function getAllWhatsappMessages(token, page = 1, limit = 10) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) return { success: false, message: "DATA NOT FOUND!", status: 404 };

            const setting = await SettingModel.findOne();
        if (!setting || !setting.whatsappMessages || setting.whatsappMessages.length === 0) {
            return { success: true, message: "No messages found", data: [], status: 200 };
        }

        const messages = setting.whatsappMessages;

        // Pagination logic
        const total = messages.length;
        const totalPages = Math.ceil(total / limit);
        const paginatedMessages = messages.slice((page - 1) * limit, page * limit);

        return {
            success: true,
            message: "Messages fetched successfully",
            data: paginatedMessages,
            totalMessages: total,
            totalPages: totalPages,
            currentPage: page,
            status: 200,
        };
    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function getAllMessages(token) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) return { success: false, message: "DATA NOT FOUND!", status: 404 };

        const setting = await SettingModel.findOne();
        if (!setting || !setting.whatsappMessages || setting.whatsappMessages.length === 0) {
            return { success: true, message: "No messages found", data: [], status: 200 };
        }

        const messages = setting.whatsappMessages;

        return {
            success: true,
            message: "Messages fetched successfully",
            data: messages,
            status: 200,
        };
    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function getWhatsappMessageById(token, messageId) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) return { success: false, message: "MASTER NOT FOUND!", status: 404 };

            const setting = await SettingModel.findOne();
        if (!setting) return { success: false, message: "Settings not found", status: 404 };

        const message = setting.whatsappMessages.find(msg => msg._id.toString() === messageId);
        if (!message) return { success: false, message: "Message not found", status: 404 };

        return { success: true, message: "Message fetched", data: message, status: 200 };
    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function deleteWhatsappMessage(token, messageId) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) return { success: false, message: "MASTER NOT FOUND!", status: 404 };

            const setting = await SettingModel.findOne();
        if (!setting) return { success: false, message: "Settings not found", status: 404 };

        setting.whatsappMessages = setting.whatsappMessages.filter(msg => msg._id.toString() !== messageId);
        await setting.save();

        return { success: true, message: "Message deleted", data: setting.whatsappMessages, status: 200 };
    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}

async function updateWhatsappMessage(token, messageId, updatedData) {
    try {
        const authModel = await AuthModel.findOne({ token });
        if (!authModel) return { success: false, message: "MASTER NOT FOUND!", status: 404 };

            const setting = await SettingModel.findOne();
        if (!setting) return { success: false, message: "Settings not found", status: 404 };

        const message = setting.whatsappMessages.find(msg => msg._id.toString() === messageId);
        if (!message) return { success: false, message: "Message not found", status: 404 };

        message.title = updatedData.title || message.title;
        message.description = updatedData.description || message.description;

        await setting.save();

        return { success: true, message: "Message updated", data: message, status: 200 };
    } catch (error) {
        console.error(error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}
module.exports = { updateSetting, getSetting, addLeadStatus, getLeadStatuses, updateLeadStatus, deleteLeadStatus, getLeadStatusesWithPagination, registerWhatsappMessage, getAllWhatsappMessages, getWhatsappMessageById, deleteWhatsappMessage, updateWhatsappMessage, getAllMessages  };
