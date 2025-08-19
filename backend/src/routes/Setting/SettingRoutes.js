const express = require('express');
const { updateSetting, addLeadStatus, getLeadStatuses, getLeadStatusesWithPagination, updateLeadStatus, deleteLeadStatus, getSetting, getAllMessages, registerWhatsappMessage, getAllWhatsappMessages, getWhatsappMessageById, deleteWhatsappMessage, updateWhatsappMessage } = require('../../controllers/Setting/SettingController');
const { upload } = require('../../middleware/upload');
const router = express.Router();

router.put('/updateSetting', upload.single('logo'), updateSetting);
router.get('/getSetting', getSetting);
router.post('/add-lead-status', addLeadStatus);
router.get('/all', getLeadStatuses);
router.get('/all-with-pagination', getLeadStatusesWithPagination);
router.put('/update/:leadStatusId', updateLeadStatus);
router.delete('/delete/:leadStatusId', deleteLeadStatus);
router.post('/whatsapp-message', registerWhatsappMessage);
router.get('/whatsapp-message', getAllWhatsappMessages);
router.get('/whatsapp-message-all', getAllMessages);
router.get('/whatsapp-message/:messageId', getWhatsappMessageById);
router.delete('/whatsapp-message/:messageId', deleteWhatsappMessage);
router.put('/whatsapp-message/:messageId', updateWhatsappMessage);

module.exports = router;
