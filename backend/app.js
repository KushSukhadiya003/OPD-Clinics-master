const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const socketIO = require('socket.io');
const db = require('./src/db/config/db');
const serveStatic = require('serve-static');
const path = require('path');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const axios = require('axios');
const { sendMail } = require('./src/controllers/Clinical/adminMailSent')
require('./src/utils/cronjob');

const authRoutes = require('./src/routes/auth/authRoute');
const ReceptionistRoutes = require('./src/routes/Receptionist/PatientDetailRoutes');
const PatientRoutes = require('./src/routes/Receptionist/patientRoutes');
const MasterRoutes = require('./src/routes/master/master.routes');
const AppointmentRoutes = require('./src/routes/Receptionist/AppointmentRoutes');
const ClinicalRoutes = require('./src/routes/Clinical/clinical.routes');
const SettingRoutes = require('./src/routes/Setting/SettingRoutes');
const BillingRoutes = require('./src/routes/Billing/consultant');
const patientImageRoutes = require('./src/routes/PatientImage/patientimage.router');
const ChatRoutes = require('./src/routes/Chat/ChatRoutes');
// const reportService = require('./src/services/Billing/consultant')
const dashBS = require('./src/services/master/master.dashboard.services');
const AuthModel = require('./src/models/auth/authModel')
const AppointmentModel = require('./src/models/Receptionist/AppointmentModel')

dotenv.config();

const app = express();
// server.js or app.js

app.use(cors({
    origin: '*',  // Allow all origins for now
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],  // Allow specific HTTP methods
    allowedHeaders: ['Content-Type', 'Authorization']  // Allow specific headers
}));

const PORT = process.env.PORT || 3000;

// app.use('/exports', serveStatic(path.join(__dirname, 'src', 'public', 'exports')));
app.use('/exports', serveStatic(path.join(__dirname, 'public', 'exports')));


app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.get('/exports/patients.xlsx', (req, res) => {
    const filePath = path.join(__dirname, 'src', 'public', 'exports', 'patients.xlsx');

    res.download(filePath, 'patients.xlsx', (err) => {
        if (err) {
            console.error('Error sending file:', err);
            res.status(500).send('Error sending file');
        }
    });
});

app.use('/auth', authRoutes);
app.use('/receptionist', ReceptionistRoutes);
app.use('/patient', PatientRoutes);
app.use('/master', MasterRoutes);
app.use('/appointment', AppointmentRoutes);
app.use('/clinical', ClinicalRoutes)
app.use('/consultantBilling', BillingRoutes);
app.use('/PatientImage', patientImageRoutes)
app.use('/Setting', SettingRoutes)
app.use('/chat', ChatRoutes)

app.get('/', (req, res) => {
    res.send('Welcome to the API')
})

cron.schedule('0 20 * * *', async () => {
    // cron.schedule('*/1 * * * * *', async () => {

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    //Fatching Counts 
    const totalAppointments = await AppointmentModel.countDocuments({
        dateOfAppointment: {
            $gte: startOfDay,
            $lt: endOfDay
        }
    });
    const confirmedAppointments = await AppointmentModel.countDocuments({
        status: 'confirm',
        dateOfAppointment: {
            $gte: startOfDay,
            $lt: endOfDay
        }
    });
    const pendingAppointments = await AppointmentModel.countDocuments({
        status: 'pending',
        dateOfAppointment: {
            $gte: startOfDay,
            $lt: endOfDay
        }
    });

    // Query all users who are marked as "master"
    const masterUsers = await AuthModel.find({ type: 'Master' });
    if (masterUsers.length === 0) {
        console.log('No master users found.');
        return;
    }

    // Get the payment report
    const reportData = await dashBS.getTodaysReceivedAmount();
    console.log("reportData", reportData);


    //Formatting Date
    function formatDate(timestamp) {
        const date = new Date(timestamp);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }
    const formattedDate = formatDate(Date.now());

    // Email subject and content
    const subject = `Daily Transaction Summary - ${formattedDate}`;
    const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; padding: 20px 0; background-color: #f4f4f4; border-radius: 8px 8px 0 0;">
              <img src="https://res.cloudinary.com/dgcbv3rdq/image/upload/v1728376861/sculpt_images/lnhyxjsnvypy8mxidy6s.png" alt="Logo" style="width: 150px; height: auto;">
            </div>
            <div style="padding: 20px; text-align: left;">
              <h1 style="color: #333;">Dear Master,</h1>
              <p style="font-size: 16px; color: #666;">Here is the summary of today's transactions and appointments for Sculpt Skin Care:</p>
              <div style="padding: 15px; background-color: #f9f9f9; border-radius: 8px; margin: 20px 0; text-align: left;">
                <p style="font-size: 16px; color: #333; font-weight: bold; margin: 0;">
                  <strong>Total Amount Received:</strong> ${reportData.totalReceived}
                </p>
                <p style="font-size: 16px; color: #333; font-weight: bold; margin: 0;">
                  <strong>Total Appointments:</strong> ${totalAppointments}
                </p>
                <p style="font-size: 16px; color: #333; font-weight: bold; margin: 0;">
                  <strong>Pending Appointments:</strong> ${pendingAppointments}
                </p>
                <p style="font-size: 16px; color: #333; font-weight: bold; margin: 0;">
                  <strong>Confirmed Appointments:</strong> ${confirmedAppointments}
                </p>
              </div>
            </div>
            <p style="font-size: 14px; color: #999;">Thanks for your continued support!</p>
            <div style="text-align: center; font-size: 12px; color: #999; padding: 15px 0; border-top: 1px solid #eaeaea;">
              <span style="color: #999;">© 2024 Sculpt Skin Care | 503, Swastik House, Kargil Chowk, Nandi Park Society, Piplod, Surat, Gujarat 395007</span>
              <span> | </span>
              <a href="#" style="color: #999; text-decoration: none;">Privacy Policy</a>
            </div>
          </div>
        </div>
    `

    const smsMessage = `Subject: Daily Transaction Summary - ${formattedDate}
    Dear Master,
    Here is the summary of today's transactions for Sculpt Skin Care:
    Total Amount Received: ${reportData.totalReceived}
    Total Appointments : ${totalAppointments}
    Pending Appointments : ${pendingAppointments}
    Confirmed Appointments : ${confirmedAppointments}
    `;

    // Send email, WhatsApp, and SMS to all master users
    for (const user of masterUsers) {
        // Sending email
        sendMail(subject, htmlContent, user.email); // Assuming sendMail can accept the recipient email

        //Sending WhatsApp Message using Meta
        // const sendMessage = async () => {
        //     const accessToken = process.env.ACCESS_TOKEN; // Replace with your access token
        //     const phoneNumberId = process.env.PHONE_NUMBER_ID;
        //     const apiUrl = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;

        //     const messageData = {
        //         messaging_product: 'whatsapp',
        //         to: '91' + user.phoneNumber,
        //         type: 'template',
        //         template: {
        //             name: 'daily_reports', // Approved template
        //             language: {
        //                 code: 'en_US',
        //             },
        //             components: [
        //                 {
        //                     type: 'header',
        //                     parameters: [
        //                         { type: 'text', text: `${formattedDate}` }, // Example: Adding date to the header
        //                     ],
        //                 },
        //                 {
        //                     type: 'body',
        //                     parameters: [
        //                         { type: 'text', text : `${reportData.totalReceived}` },
        //                         { type: 'text', text : `${totalAppointments}` },
        //                         { type: 'text', text : `${pendingAppointments}` },
        //                         { type: 'text', text : `${confirmedAppointments}` },
        //                     ],
        //                 },
        //             ],
        //         },
        //     };

        //     try {
        //         const response = await axios.post(apiUrl, messageData, {
        //             headers: {
        //                 Authorization: `Bearer ${accessToken}`,
        //                 'Content-Type': 'application/json',
        //             },
        //         });
        //         console.log('Message sent successfully:', response.data);
        //     } catch (error) {
        //         console.error('Error sending message:', error.response?.data || error.message);
        //     }
        // };

        // sendMessage();

        const sendTemplateMessage = async () => {
            const url = 'https://graph.facebook.com/v21.0/482036298328054/messages'; // Replace YOUR_PHONE_NUMBER_ID
            const token = 'EAAGO3DsgQfsBOxoCj5tBmeRioI2EhTVnwXYDYAqaITtJfZADVAlVCRb9ush2iWeeU989h2CFrOt1dgTxMy2Qj0aw4vmfq2JqL3EhONJg6LSKhZBxbD31vyK0HkdHwKAnElehLgQoXwrK2vfPKtnTRNNJKShaxwRq7IORGUotSFsxdxn58PvF28PHYis49NKSKEfT9esYe6bRlc5TZALlZCaaQpsZD'; // Replace with your access token

            const data = {
                messaging_product: "whatsapp",
                to: `91+${user.phoneNumber}`, // Replace with recipient's phone number
                type: "template",
                template: {
                    name: "report_data", // Replace with your template name
                    language: {
                        code: "en_US"
                    },
                    components: [
                        {
                            type: 'header',
                            parameters: [
                                { type: 'text', text: `${formattedDate}` }, // Example: Adding date to the header
                            ],
                        },
                        {
                            type: 'body',
                            parameters: [
                                { type: 'text', text: `${reportData.totalReceived}` },
                                { type: 'text', text: `${totalAppointments}` },
                                { type: 'text', text: `${pendingAppointments}` },
                                { type: 'text', text: `${confirmedAppointments}` },
                            ],
                        },
                    ],
                }
            };

            try {
                const response = await axios.post(url, data, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                console.log('Message sent:', response.data);
            } catch (error) {
                console.error('Error sending message:', error.response ? error.response.data : error.message);
            }
        };

        // sendTemplateMessage();


        // Sending WhatsApp message using twillio
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const client = require('twilio')(accountSid, authToken);
        // try {
        //     await client.messages.create({
        //         from: `${process.env.TWILIO_WHATSAPP_NUMBER}`,
        //         contentSid: `${process.env.CONTENT_SID}`,
        //         contentVariables: '{"1":"12/1","2":"3pm"}',
        //         to: `whatsapp:+91${user.phoneNumber}` // Assuming phoneNumber is the user's mobile number
        //     });
        //     console.log(`WhatsApp message sent to ${user.phoneNumber}`);
        // } catch (error) {
        //     console.error(`Error sending WhatsApp message to ${user.phoneNumber}:`, error);
        // }

        //Sending SMS using twilio
        // try {
        //     await client.messages.create({
        //         body: smsMessage,
        //         from: process.env.TWILIO_PHONE_NUMBER,
        //         to: `+91${user.phoneNumber}`, // Assuming phoneNumber is the user's mobile number
        //     });
        //     console.log(`SMS sent to ${user.phoneNumber}`);
        // } catch (error) {
        //     console.error(`Error sending SMS to ${user.phoneNumber}:`, error);
        // }


    }

}, {
    timezone: "Asia/Kolkata"
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


// const server = http.createServer(app);
// const io = socketIO(server, {
//   cors: {
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//     credentials: true
//   }
// });

// // Socket.IO connection handling
// io.on('connection', (socket) => {
//   console.log('A user connected');

//   socket.on('setup', (userData) => {
//     socket.join(userData._id);
//     socket.emit('connected');
//   });

//   socket.on('join chat', (room) => {
//     socket.join(room);
//     console.log('User joined room: ' + room);
//   });

//   socket.on('typing', (room) => socket.in(room).emit('typing'));
//   socket.on('stop typing', (room) => socket.in(room).emit('stop typing'));

//   socket.on("message recieved", (newMessageReceived) => {
//     if (!newMessageReceived || !newMessageReceived.chat) {
//       console.error("Invalid message received:", newMessageReceived);
//       return;
//     }

//     const chat = newMessageReceived.chat;
//     if (!chat.users) {
//       console.error("chat.users is undefined for message:", newMessageReceived);
//       return;
//     }

//     chat.users.forEach((user) => {
//       if (user._id === newMessageReceived.sender._id) return;
//       socket.in(user._id).emit('message received', newMessageReceived);
//     });
//   });

//   socket.on('disconnect', () => {
//     console.log('User disconnected');
//   });
// });

// Replace app.listen with server.listen
// server.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });
