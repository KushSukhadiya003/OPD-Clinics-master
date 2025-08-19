const nodemailer = require('nodemailer');
const cron = require('node-cron');
require('dotenv').config();
const reportService = require('../../services/Billing/consultant')

const transporter = nodemailer.createTransport({
  service: 'gmail', // or any other service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async (subject, htmlContent, userMail) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userMail, // Ensure this is correct
      subject: subject,
      html: htmlContent,
    };
    console.log("userMail",userMail);
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
  } catch (error) {
    console.error('Error sending email: ', error);
  }
};

// Schedule the task to run daily at 10:00 PM



console.log('Cron job scheduled. Waiting for the specified time...');

module.exports = {sendMail}
