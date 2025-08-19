const cron = require('node-cron');
const patientService = require('../services/Receptionist/PatientDetailService');
const settingModel = require('../models/auth/settingModel');

// Running the job every 30 minutes
cron.schedule('*/30 * * * *', async () => {
    console.log("Running Facebook Lead Fetch and Registration...");

    const setting = await settingModel.find();

    // You can fetch the token from an environment variable or a database
    const facebookAccessToken = setting[0]?.facebookPageAccessToken;

    // Process leads
    await patientService.processLeadsForPage(facebookAccessToken);
});
