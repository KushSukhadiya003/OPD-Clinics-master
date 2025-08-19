const AuthModel = require('../../models/auth/authModel');
const appointment = require('../../models/Receptionist/AppointmentModel');
const AppointmentModel = require('../../models/Receptionist/AppointmentModel');
const PatientModel = require('../../models/Receptionist/patientModel');
const PatientDetailModel = require('../../models/Receptionist/PatientDetailModel');
const finalbillingModel = require('../../models/Billing/finalBilling')
const consultantBillingModel = require('../../models/Billing/consultant')
const crypto = require('crypto');
const twilio = require('twilio')
const nodemailer = require('nodemailer');
require('dotenv').config();


// async function addAppointment(token, patientId, dateOfAppointment, bookingType, subReference, notification, branchAddress) {
//     try {
//         // Find the patient
//         const patient = await PatientModel.findById(patientId);
//         if (!patient) {
//             return {
//                 success: false,
//                 message: "PATIENT NOT AVAILABLE!",
//                 status: 409,
//             };
//         }

//         // Find all appointments of the patient
//         const appointmentPatient = await AppointmentModel.find({ patientId }).sort({ createdAt: -1 });
//         if (!appointmentPatient) {
//             return {
//                 success: false,
//                 message: "PATIENT APPOINTMENT NOT AVAILABLE!",
//                 status: 409,
//             };
//         }

//         console.log("appointmentPatient", appointmentPatient);
//         console.log("token", token);

//         // Find the user from the AuthModel using userId
//         const authModel = await AuthModel.findOne({ token: token });
//         console.log("authModel", authModel);

//         if (!authModel) {
//             return {
//                 success: false,
//                 message: "USER NOT FOUND!",
//                 status: 404,
//             };
//         }

//         const previousAppointments = await AppointmentModel.countDocuments({ patientId });
//         const patientType = previousAppointments === 0 ? "new" : "old";

//         // Format time of the appointment
//         const appointmentTime = new Date(dateOfAppointment);
//         let hours = appointmentTime.getHours();
//         const minutes = appointmentTime.getMinutes();
//         const ampm = hours >= 12 ? 'PM' : 'AM';
//         hours = hours % 12;
//         hours = hours ? hours : 12; // the hour '0' should be '12'
//         const formattedTime = `${hours}:${minutes < 10 ? '0' + minutes : minutes} ${ampm}`;

//         const options = { weekday: 'long' };
//         const day = String(appointmentTime.getDate()).padStart(2, '0');
//         const month = String(appointmentTime.getMonth() + 1).padStart(2, '0'); // Months are zero-based
//         const year = String(appointmentTime.getFullYear()); // Get the last two digits of the year
//         const dayOfWeek = appointmentTime.toLocaleDateString('en-US', options);


//         // Format the date as dd-mm-yy
//         const formattedDate = `${day}-${month}-${year} | ${dayOfWeek}`;

//         // Handle notifications (Email, Text, WhatsApp)
//         if (Array.isArray(notification)) {
//             const patientEmail = patient.email;  // Use patient model for email
//             const patientPhoneNumber = patient.phoneNumber;  // Use patient model for phone number
//             const patientName = patient.firstName;  // Use patient model for name
//             const message = 'Appointment booked successfully';

//             console.log("patientName", patientName);
//             console.log("patientPhoneNumber", patientPhoneNumber);
//             console.log("patientEmail", patientEmail);

//             for (const method of notification) {
//                 if (method === 'email' && patientEmail) {
//                     const transporter = nodemailer.createTransport({
//                         service: 'gmail',
//                         auth: {
//                             user: process.env.EMAIL_USER,
//                             pass: process.env.EMAIL_PASS,
//                         },
//                     });

//                     const mailOptions = {
//                         from: process.env.EMAIL_USER,
//                         to: patientEmail,
//                         subject: "Appointment Book Status",
//                         html: `
//                           <div style="font-family: Arial, sans-serif; color: #333;">
//                             <img src="https://inside.shiksha-reform.in:3000/profile/uploads/PP3Hpdp.png" alt="Shiksha-Reform" width="170px" style="display:block;margin-bottom:20px;">

//                             <div style="background-color: #f2f2f2; padding: 20px; border-radius: 5px;">
//                               <h3 style="color:#444;">Thank You for Your Appointment! Welcome to Sculpt</h3>

//                               <p>Dear ${patientName},<br><br>
//                                 Congratulations ${message}! We are delighted to welcome you to Sculpt Skin Care.
//                               </p>

//                               <p><strong>Appointment Details:</strong></p>
//                               <ul style="list-style-type: none; padding: 0;">
//                                 <li><strong>Doctor Name:</strong> ${patient.doctorName}</li>
//                                 <li><strong>Branch:</strong> ${patient.branch}</li>
//                                 <li><strong>Branch Address :</strong> ${branchAddress}</li>
//                                 <li><strong>Appointment Date:</strong> ${formattedDate}</li>
//                                 <li><strong>Appointment Time:</strong> ${formattedTime}</li>

//                               </ul>

//                               <p>Thank you once again for choosing Sculpt Skin Care.</p>
//                             </div>
//                           </div>
//                         `,
//                     };

//                     await transporter.sendMail(mailOptions);
//                 }

//                 if (method === 'whatsapp' && patientPhoneNumber) {
//                     // Handle WhatsApp
//                 }

//                 if (method === 'text' && patientPhoneNumber) {
//                     // Handle Text Message
//                 }
//             }
//         }



//         // Create new appointment
//         const newAppointment = new AppointmentModel({
//             patientId: patient._id,
//             firstName: patient.firstName,
//             middleName: patient.middleName,
//             lastName: patient.lastName,
//             dateOfAppointment: dateOfAppointment,
//             issue: patient.problem,
//             bookingType: bookingType,
//             patientType: patientType,
//             branch: patient.branch,
//             doctor: patient.doctorName,
//             doctorEmail: patient.doctorEmail,
//             reference: patient.reference,
//             subReference: subReference,
//             remark: patient.remark,
//             notification: notification,
//             phoneNumber: patient.phoneNumber,
//             time: formattedTime,
//             branchAddress: branchAddress,
//             appointmentBookedBy: authModel._id  // Save the ID of the user who booked the appointment
//         });

//         await newAppointment.save();

//         return {
//             success: true,
//             message: "APPOINTMENT ADDED SUCCESSFULLY!",
//             status: 201,
//         };
//     } catch (error) {
//         console.error(error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//         };
//     }
// }

async function addAppointment(token, patientId, dateOfAppointment, bookingType, subReference, notification, branchAddress, doctor, remark, doctorId, issue, branch) {
    try {
        const appointmentDateTime = new Date(dateOfAppointment);

        const formattedTime = appointmentDateTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        const formattedDate = appointmentDateTime.toISOString().split('T')[0]; // "2024-10-02"

        // const existingAppointmentForSameDay = await AppointmentModel.findOne({
        //     patientId,
        //     dateOfAppointment: formattedDate  // Only check by the date, not time
        // });
        const existingAppointmentForSameDay = await AppointmentModel.findOne({
            patientId,
            dateOfAppointment: {
                $gte: new Date(formattedDate), // Start of the day
                $lt: new Date(new Date(formattedDate).setDate(new Date(formattedDate).getDate() + 1)) // End of the day
            }
        });


        if (existingAppointmentForSameDay) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR THIS DAY, CHOOSE ANOTHER DAY!",
                status: 409,
            };
        }

        const existingAppointment = await AppointmentModel.findOne({
            dateOfAppointment: formattedDate, // Use the date part only
            time: formattedTime // Use the time in "3:05 PM" format
        });

        if (existingAppointment) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR GIVEN TIME, CHOOSE ANOTHER TIME!",
                status: 409,
            };
        }

        let patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }
        if (issue) patient.problem = issue;
        if (branch) patient.branch = branch;
        if (doctor) patient.doctorName = doctor;
        if (remark) patient.remark = remark;

        await patient.save();

        const authModel = await AuthModel.findOne({ token: token });
        if (!authModel) {
            return {
                success: false,
                message: "USER NOT FOUND!",
                status: 404,
            };
        }

        const previousAppointments = await AppointmentModel.countDocuments({ patientId });
        const patientType = previousAppointments === 0 ? "new" : "old";

        const options = { weekday: 'long' };
        const dayOfWeek = appointmentDateTime.toLocaleDateString('en-US', options);
        const formattedDateForNotification = `${appointmentDateTime.getDate()}-${appointmentDateTime.getMonth() + 1}-${appointmentDateTime.getFullYear()} | ${dayOfWeek}`;

        // Handle notifications (Email, WhatsApp, Text)
        if (Array.isArray(notification)) {
            const patientEmail = patient.email;
            const patientPhoneNumber = patient.phoneNumber;
            const patientName = patient.firstName;
            const message = 'Appointment booked successfully';
            const doctorinmail = doctor || patient.doctorName;

            for (const method of notification) {
                if (method === 'email' && patientEmail) {
                    const transporter = nodemailer.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        },
                    });

                    const mailOptions = {
                        from: process.env.EMAIL_USER,
                        to: patientEmail,
                        subject: "Appointment Book Status",
                        html: `
                          <div style="font-family: Arial, sans-serif; color: #333;">
                            <img src="https://res.cloudinary.com/dnjajdhsh/image/upload/v1728379536/logo/pegi23zsscbb7dcvfdfg.png" alt="Sculpt" width="170px" style="display:block;margin-bottom:20px;">
                            
                            <div style="background-color: #f2f2f2; padding: 20px; border-radius: 5px;">
                              <h3 style="color:#444;">Thank You for Your Appointment! Welcome to Sculpt</h3>
                              
                              <p>Dear ${patientName},<br><br>
                                Congratulations ${message}! We are delighted to welcome you to Sculpt Skin Care.
                              </p>
                      
                              <p><strong>Appointment Details:</strong></p>
                              <ul style="list-style-type: none; padding: 0;">
                                <li><strong>Doctor Name:</strong> ${doctorinmail}</li>
                                <li><strong>Branch:</strong> ${branch || patient.branch}</li>
                                <li><strong>Branch Address :</strong> ${branchAddress}</li>
                                <li><strong>Appointment Date:</strong> ${formattedDateForNotification}</li>
                                <li><strong>Appointment Time:</strong> ${formattedTime}</li>
                                
                              </ul>
                      
                              <p>Thank you once again for choosing Sculpt Skin Care.</p>
                            </div>
                          </div>
                        `,
                    };

                    await transporter.sendMail(mailOptions);
                }

                if (method === 'Whatsapp' && patientPhoneNumber) {
                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;
                    const client = require('twilio')(accountSid, authToken);

                    client.messages
                        .create({
                            from: `${process.env.TWILIO_WHATSAPP_NUMBER}`,
                            contentSid: `${process.env.CONTENT_SID}`,
                            contentVariables: '{"1":"12/1","2":"3pm"}',
                            to: `whatsapp:+91${patientPhoneNumber}`
                        })
                        .then(message => {
                            console.log(message.sid);
                            // You might want to return or send a response here
                        })
                        .catch(error => {
                            console.error("Error sending message:", error);
                            // Handle the error appropriately
                        });

                }


                if (method === 'Text' && patientPhoneNumber) {
                    // Handle Text message here
                    const smsMessage = `Thank You for Your Appointment! Welcome to Sculpt Skin Care

Dear ${patientName},

Congratulations ${message}! We are excited to welcome you to Sculpt Skin Care.

Appointment Details:
- Doctor Name: ${doctorinmail}
- Branch: ${branch || patient.branch}
- Branch Address: ${branchAddress}
- Appointment Date: ${formattedDateForNotification}
- Appointment Time: ${formattedTime}

Thank you for choosing Sculpt Skin Care!`;
                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;

                    console.log("accountSid", accountSid, authToken);

                    const client = twilio(accountSid, authToken);
                    async function createMessage() {
                        const message = await client.messages.create({
                            body: smsMessage,
                            from: process.env.TWILIO_PHONE_NUMBER,
                            to: `+91${patientPhoneNumber}`,
                        });
                    }

                    createMessage();
                }
            }
        }

        // Create new appointment
        const newAppointment = new AppointmentModel({
            patientId: patient._id,
            doctorId: doctorId,
            firstName: patient.firstName,
            middleName: patient.middleName,
            lastName: patient.lastName,
            dateOfAppointment, // Store only the date
            issue: issue || patient.problem, //
            bookingType: bookingType,
            patientType: patientType,
            branch: branch || patient.branch, //
            doctor: doctor || patient.doctorName,
            doctorEmail: patient.doctorEmail,
            reference: patient.reference,
            subReference: subReference,
            remark: remark || patient.remark,
            notification: notification,
            phoneNumber: patient.phoneNumber,
            time: formattedTime, // Store only the time
            branchAddress: branchAddress,
            appointmentBookedBy: authModel._id
        });

        await newAppointment.save();

        return {
            success: true,
            message: "APPOINTMENT ADDED SUCCESSFULLY!",
            status: 201,
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

//====================== Update Appointmnet ===========================
async function updateAppointment(appointmentId, firstName, middleName, lastName, phoneNumber, dateOfAppointment, issue, bookingType, branch, doctor, reference, subReference, remark, doctorEmail, branchAddress, doctorId) {
    try {

        const appointmentTime = new Date(dateOfAppointment);
        let hours = appointmentTime.getHours();
        const minutes = appointmentTime.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const formattedTime = `${hours}:${minutes < 10 ? '0' + minutes : minutes} ${ampm}`;
        const appointment = await AppointmentModel.findByIdAndUpdate(
            appointmentId,
            {
                firstName,
                middleName,
                lastName,
                phoneNumber,
                dateOfAppointment,
                issue,
                bookingType,
                branch,
                doctor,
                reference,
                subReference,
                remark,
                doctorEmail,
                time: formattedTime,
                branchAddress,
                doctorId
            },
            { new: true } // This option returns the updated document
        );

        if (!appointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT AVAILABLE!",
                status: 409,
            };
        }
        let patient = await PatientModel.findById(appointment.patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(appointment.patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }
        if (issue) {
            patient.problem = issue
            await patient.save();
        }
        if (branch) {
            patient.branch = branch
            await patient.save();
        }
        if (doctor) {
            patient.doctorName = doctor
            await patient.save();
        }
        if (remark) {
            patient.remark = remark
            await patient.save();
        }

        return {
            success: true,
            message: "APPOINTMENT UPDATED SUCCESSFULLY!",
            status: 201,
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ======================= Appointment by Doctor ======================

async function appointmentByDoctors(appointmentId, token, newDateOfAppointment) {
    try {
        // Step 1: Retrieve the existing appointment by its ID
        const existingAppointment = await AppointmentModel.findById(appointmentId);

        if (!existingAppointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT FOUND!",
                status: 404,
            };
        }

        const patientId = existingAppointment.patientId;

        // Step 2: Check if the patient has an existing appointment on the same day
        const appointmentDateTime = new Date(newDateOfAppointment);

        const formattedDate = appointmentDateTime.toISOString().split('T')[0]; // Format new date

        const existingAppointmentForSameDay = await AppointmentModel.findOne({
            patientId,
            dateOfAppointment: {
                $gte: new Date(formattedDate), // Start of the day
                $lt: new Date(new Date(formattedDate).setDate(new Date(formattedDate).getDate() + 1)) // End of the day
            }
        });

        if (existingAppointmentForSameDay) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR THIS DAY, CHOOSE ANOTHER DAY!",
                status: 409,
            };
        }

        const formattedTime = appointmentDateTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        const existingAppointments = await AppointmentModel.findOne({
            dateOfAppointment: formattedDate, // Use the date part only
            time: formattedTime // Use the time in "3:05 PM" format
        });

        if (existingAppointments) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR GIVEN TIME, CHOOSE ANOTHER TIME!",
                status: 409,
            };
        }

        const authData = await AuthModel.findOne({ token: token });
        if (!authData) {
            return {
                success: false,
                message: "USER NOT FOUND!",
                status: 404,
            };
        }

        // Step 3: Create a new appointment using the existing appointment data but with the updated date
        const newAppointment = new AppointmentModel({
            patientId: existingAppointment.patientId,
            doctorId: existingAppointment.doctorId,
            firstName: existingAppointment.firstName,
            middleName: existingAppointment.middleName,
            lastName: existingAppointment.lastName,
            dateOfAppointment: newDateOfAppointment, // New date of appointment
            issue: existingAppointment.issue,
            bookingType: existingAppointment.bookingType,
            patientType: existingAppointment.patientType,
            branch: existingAppointment.branch,
            doctor: existingAppointment.doctor,
            doctorEmail: existingAppointment.doctorEmail,
            reference: existingAppointment.reference,
            subReference: existingAppointment.subReference,
            remark: existingAppointment.remark,
            notification: existingAppointment.notification, // Use new or existing notification settings
            status: "pending",
            phoneNumber: existingAppointment.phoneNumber,
            time: formattedTime, // Keep the time same or modify if needed
            branchAddress: existingAppointment.branchAddress,
            appointmentBookedBy: authData._id,
            doctorBookedThis: true
        });

        // Step 4: Save the new appointment
        await newAppointment.save();

        // const colorAppointment = await AppointmentModel.find({ patientId: patientId }).sort({ dateOfAppointment: -1 });
        // if (!colorAppointment) {
        //     return {
        //         success: false,
        //         message: "NO APPOINTMENT FOUND FOR THIS PATIENT!",
        //         status: 404,
        //     }
        // }

        // if (colorAppointment.length > 1) {
        //     const secondAppointmentId = colorAppointment[1]._id; // Get the _id of the second appointment

        //     // Update the status of the second appointment
        //     await AppointmentModel.findByIdAndUpdate(secondAppointmentId, { status: "appointmentBooked" });

        //     return {
        //         success: true,
        //         message: "Second appointment status updated to 'appointmentBooked'.",
        //     };
        // } else {
        //     return {
        //         success: false,
        //         message: "Less than two appointments found for this patient.",
        //         status: 404,
        //     };
        // }

        // console.log("colorAppointment", colorAppointment);

        let patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }

        const options = { weekday: 'long' };
        const dayOfWeek = appointmentDateTime.toLocaleDateString('en-US', options);
        const formattedDateForNotification = `${appointmentDateTime.getDate()}-${appointmentDateTime.getMonth() + 1}-${appointmentDateTime.getFullYear()} | ${dayOfWeek}`;
        const patientName = patient.firstName;
        const doctorinmail = newAppointment.doctor;
        const branchAddress = newAppointment.branchAddress;

        // Step 5: Handle notifications (Email, WhatsApp, Text)
        if (Array.isArray(newAppointment.notification)) {
            const patientEmail = patient.email;
            const patientPhoneNumber = patient.phoneNumber;
            const message = 'New Appointment Booked Successfully';

            for (const method of newAppointment.notification) {
                if (method === 'email' && patientEmail) {
                    const transporter = nodemailer.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        },
                    });

                    const mailOptions = {
                        from: process.env.EMAIL_USER,
                        to: patientEmail,
                        subject: "New Appointment Booking Status",
                        html: `
                          <div style="font-family: Arial, sans-serif; color: #333;">
                            <img src="https://res.cloudinary.com/dnjajdhsh/image/upload/v1728379536/logo/pegi23zsscbb7dcvfdfg.png" alt="Sculpt" width="170px" style="display:block;margin-bottom:20px;">
                            
                            <div style="background-color: #f2f2f2; padding: 20px; border-radius: 5px;">
                              <h3 style="color:#444;">Thank You for Your Appointment! Welcome to Sculpt</h3>
                              
                              <p>Dear ${patientName},<br><br>
                                Congratulations ${message}! We are delighted to welcome you to Sculpt Skin Care.
                              </p>
                      
                              <p><strong>Appointment Details:</strong></p>
                              <ul style="list-style-type: none; padding: 0;">
                                <li><strong>Doctor Name:</strong> ${doctorinmail}</li>
                                <li><strong>Branch:</strong> ${newAppointment.branch}</li>
                                <li><strong>Branch Address :</strong> ${branchAddress}</li>
                                <li><strong>Appointment Date:</strong> ${formattedDateForNotification}</li>
                                <li><strong>Appointment Time:</strong> ${formattedTime}</li>
                                
                              </ul>
                      
                              <p>Thank you once again for choosing Sculpt Skin Care.</p>
                            </div>
                          </div>
                        `,
                    };

                    await transporter.sendMail(mailOptions);
                }

                if (method === 'Whatsapp' && patientPhoneNumber) {
                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;
                    const client = require('twilio')(accountSid, authToken);

                    client.messages
                        .create({
                            from: `${process.env.TWILIO_WHATSAPP_NUMBER}`,
                            contentSid: `${process.env.CONTENT_SID}`,
                            contentVariables: '{"1":"12/1","2":"3pm"}',
                            to: `whatsapp:+91${patientPhoneNumber}`
                        })
                        .then(message => {
                            console.log(message.sid);
                        })
                        .catch(error => {
                            console.error("Error sending WhatsApp message:", error);
                        });
                }

                if (method === 'Text' && patientPhoneNumber) {
                    const smsMessage = `Thank You for Your Appointment! Welcome to Sculpt Skin Care

Dear ${patientName},

Congratulations ${message}! We are excited to welcome you to Sculpt Skin Care.

Appointment Details:
- Doctor Name: ${doctorinmail}
- Branch: ${newAppointment.branch}
- Branch Address: ${branchAddress}
- Appointment Date: ${formattedDateForNotification}
- Appointment Time: ${formattedTime}

Thank you for choosing Sculpt Skin Care!`;

                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;

                    const client = twilio(accountSid, authToken);
                    await client.messages.create({
                        body: smsMessage,
                        from: process.env.TWILIO_PHONE_NUMBER,
                        to: `+91${patientPhoneNumber}`,
                    });
                }
            }
        }

        return {
            success: true,
            message: "NEW APPOINTMENT BOOKED AND NOTIFICATIONS SENT!",
            status: 201,
            appointmentId: newAppointment._id
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Internal Server Error",
            success: false,
        };
    }
}

// ======================= Get Appointment by Doctor ======================
async function getAppointmentByDoctors(patientId, token, page, limit) {
    try {
        const authData = await AuthModel.findOne({ token: token });
        if (!authData) {
            return {
                success: false,
                message: "USER NOT FOUND!",
                status: 404,
            };
        }
        let patientData = await PatientModel.findById(patientId);
        if (!patientData) {
            patientData = await PatientDetailModel.findById(patientId);
        }
        if (!patientData) {
            return {
                success: false,
                message: "PATIENT NOT FOUND!",
                status: 404,
            };
        }

        // Parse and validate pagination parameters
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Fetch total number of appointments for the patient
        const totalAppointments = await AppointmentModel.countDocuments({ patientId: patientId, doctorBookedThis: true });

        // Fetch the appointments with pagination
        const existingAppointment = await AppointmentModel.find({ patientId: patientId, doctorBookedThis: true })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        if (!existingAppointment || existingAppointment.length === 0) {
            return {
                success: false,
                message: "NO APPOINTMENTS FOUND!",
                status: 404,
            };
        }

        // Return the result with pagination details
        return {
            success: true,
            message: "APPOINTMENTS FOUND!",
            status: 200,
            authData: authData,
            appointments: existingAppointment,
            currentPage: page,
            totalPages: Math.ceil(totalAppointments / limit),
            totalCount: totalAppointments,
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ================ Doctor Appointment Upadte ======================
async function doctorAppointmentUpdate(appointmentId, token, newDateOfAppointment) {
    try {
        // Step 1: Retrieve the existing appointment by its ID
        const existingAppointment = await AppointmentModel.findById(appointmentId);

        if (!existingAppointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT FOUND!",
                status: 404,
            };
        }

        const patientId = existingAppointment.patientId;

        // Step 2: Check if the patient has an existing appointment on the same day
        const appointmentDateTime = new Date(newDateOfAppointment);

        const formattedDate = appointmentDateTime.toISOString().split('T')[0]; // Format new date

        const existingAppointmentForSameDay = await AppointmentModel.findOne({
            patientId,
            dateOfAppointment: {
                $gte: new Date(formattedDate), // Start of the day
                $lt: new Date(new Date(formattedDate).setDate(new Date(formattedDate).getDate() + 1)) // End of the day
            }
        });

        if (existingAppointmentForSameDay) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR THIS DAY, CHOOSE ANOTHER DAY!",
                status: 409,
            };
        }

        const formattedTime = appointmentDateTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        const existingAppointments = await AppointmentModel.findOne({
            dateOfAppointment: formattedDate, // Use the date part only
            time: formattedTime // Use the time in "3:05 PM" format
        });

        if (existingAppointments) {
            return {
                success: false,
                message: "APPOINTMENT ALREADY BOOKED FOR GIVEN TIME, CHOOSE ANOTHER TIME!",
                status: 409,
            };
        }

        const authData = await AuthModel.findOne({ token: token });
        if (!authData) {
            return {
                success: false,
                message: "USER NOT FOUND!",
                status: 404,
            };
        }

        // Step 3: Update the dateOfAppointment in the existing appointment
        existingAppointment.dateOfAppointment = newDateOfAppointment;
        existingAppointment.time = formattedTime; // Update the time if necessary

        // Step 4: Save the updated appointment
        await existingAppointment.save();

        let patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT AVAILABLE!",
                status: 409,
            };
        }

        const options = { weekday: 'long' };
        const dayOfWeek = appointmentDateTime.toLocaleDateString('en-US', options);
        const formattedDateForNotification = `${appointmentDateTime.getDate()}-${appointmentDateTime.getMonth() + 1}-${appointmentDateTime.getFullYear()} | ${dayOfWeek}`;
        const patientName = patient.firstName;
        const doctorinmail = existingAppointment.doctor;
        const branchAddress = existingAppointment.branchAddress;

        // Step 5: Handle notifications (Email, WhatsApp, Text)
        if (Array.isArray(existingAppointment.notification)) {
            const patientEmail = patient.email;
            const patientPhoneNumber = patient.phoneNumber;
            const message = 'Appointment Date Updated Successfully';

            for (const method of existingAppointment.notification) {
                if (method === 'email' && patientEmail) {
                    const transporter = nodemailer.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        },
                    });

                    const mailOptions = {
                        from: process.env.EMAIL_USER,
                        to: patientEmail,
                        subject: "Appointment Date Updated",
                        html: `
                          <div style="font-family: Arial, sans-serif; color: #333;">
                            <img src="https://res.cloudinary.com/dnjajdhsh/image/upload/v1728379536/logo/pegi23zsscbb7dcvfdfg.png" alt="Sculpt" width="170px" style="display:block;margin-bottom:20px;">
                            
                            <div style="background-color: #f2f2f2; padding: 20px; border-radius: 5px;">
                              <h3 style="color:#444;">Your Appointment Date Has Been Updated!</h3>
                              
                              <p>Dear ${patientName},<br><br>
                                ${message}! We are delighted to confirm your updated appointment details at Sculpt Skin Care.
                              </p>
                      
                              <p><strong>Updated Appointment Details:</strong></p>
                              <ul style="list-style-type: none; padding: 0;">
                                <li><strong>Doctor Name:</strong> ${doctorinmail}</li>
                                <li><strong>Branch:</strong> ${existingAppointment.branch}</li>
                                <li><strong>Branch Address :</strong> ${branchAddress}</li>
                                <li><strong>New Appointment Date:</strong> ${formattedDateForNotification}</li>
                                <li><strong>Appointment Time:</strong> ${formattedTime}</li>
                                
                              </ul>
                      
                              <p>Thank you once again for choosing Sculpt Skin Care.</p>
                            </div>
                          </div>
                        `,
                    };

                    await transporter.sendMail(mailOptions);
                }

                if (method === 'Whatsapp' && patientPhoneNumber) {
                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;
                    const client = require('twilio')(accountSid, authToken);

                    client.messages
                        .create({
                            from: `${process.env.TWILIO_WHATSAPP_NUMBER}`,
                            contentSid: `${process.env.CONTENT_SID}`,
                            contentVariables: '{"1":"12/1","2":"3pm"}',
                            to: `whatsapp:+91${patientPhoneNumber}`
                        })
                        .then(message => {
                            console.log(message.sid);
                        })
                        .catch(error => {
                            console.error("Error sending WhatsApp message:", error);
                        });
                }

                if (method === 'Text' && patientPhoneNumber) {
                    const smsMessage = `Your Appointment Date Has Been Updated!

Dear ${patientName},

Your appointment details at Sculpt Skin Care have been updated successfully.

Updated Appointment Details:
- Doctor Name: ${doctorinmail}
- Branch: ${existingAppointment.branch}
- Branch Address: ${branchAddress}
- Appointment Date: ${formattedDateForNotification}
- Appointment Time: ${formattedTime}

Thank you for choosing Sculpt Skin Care!`;

                    const accountSid = process.env.TWILIO_ACCOUNT_SID;
                    const authToken = process.env.TWILIO_AUTH_TOKEN;

                    const client = twilio(accountSid, authToken);
                    await client.messages.create({
                        body: smsMessage,
                        from: process.env.TWILIO_PHONE_NUMBER,
                        to: `+91${patientPhoneNumber}`,
                    });
                }
            }
        }

        return {
            success: true,
            message: "APPOINTMENT DATE UPDATED AND NOTIFICATIONS SENT!",
            status: 200,
            appointmentId: existingAppointment._id
        };
    } catch (error) {
        console.error(error);
        return {
            message: "Internal Server Error",
            success: false,
        };
    }
}



// ===================== Delete Appointmnet otp Send ======================
async function deleteAppointment(appointmentId) {
    try {

        const existAppointmnet = await AppointmentModel.findById(appointmentId);

        if (!existAppointmnet) {
            return {
                success: false,
                message: "APPOINTMENT NOT AVAILABLE!",
                status: 409,
            };
        }

        async function generateOtp() {
            return crypto.randomInt(100000, 999999).toString();
        }
        const otp = await generateOtp();

        await AppointmentModel.findByIdAndUpdate(
            appointmentId,
            { deleteotp: otp },
            { new: true }
        );

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_MAIL,
            subject: 'Your OTP Code',
            text: `Your OTP code is ${otp}`,
        };

        await transporter.sendMail(mailOptions);

        return {
            success: true,
            message: "OTP SENT TO EMAIL",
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

// =================== Verify otp to Delete Appointment =====================
async function verifyOtp(appointmentId, otp) {
    try {

        const appointmnet = await AppointmentModel.findById(appointmentId);

        if (!appointmnet) {
            return {
                success: false,
                message: "PATIENT NOT FOUND!",
                status: 404,
            };
        }

        if (appointmnet.deleteotp !== otp) {
            return {
                success: false,
                message: "INVALID OTP!",
                status: 401,
            };
        }
        await AppointmentModel.findByIdAndDelete(appointmnet._id);

        return {
            success: true,
            message: "OTP VERIFIED AND APPOINTMENT DELETED SUCCESSFULLY",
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

// ================== Conform Appointmnet ==================

async function confirmAppointment(appointmentId) {
    try {
        const appointment = await AppointmentModel.findById(appointmentId);
        if (!appointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT FOUND!",
                status: 404,
            };
        }
        appointment.status = 'confirm';
        await appointment.save();
        return {
            success: true,
            message: "APPOINTMNET CONFIRMED SUCCESSFULLY",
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

// ================== get all appointments ==================

// Function to format date in DD-MM-YYYY format
const formatDate = (date) => {
    const d = new Date(date);
    let day = d.getDate();
    let month = d.getMonth() + 1; // Months are zero-based
    const year = d.getFullYear();

    if (day < 10) day = '0' + day;
    if (month < 10) month = '0' + month;

    return `${day}-${month}-${year}`;
};

// async function getAllappointments(page, limit, date, status, issue) {
//     try {
//         // Parse and set defaults for page and limit
//         page = Math.max(parseInt(page, 10), 1);
//         limit = Math.max(parseInt(limit, 10), 1);
//         const skip = (page - 1) * limit;

//         // Define start and end of the day for the given date
//         const inputDate = new Date(date);
//         const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
//         const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

//         // Build the match filter for date and optional status
//         const matchFilter = {
//             dateOfAppointment: {
//                 $gte: startOfDay,
//                 $lt: endOfDay
//             }
//         };

//         // If status is provided, add it to the match filter
//         if (status) {
//             matchFilter.status = status.toLowerCase(); // Ensure status is in lowercase (for consistency)
//         }

//         if (issue) {
//             matchFilter.issue = { $in: [issue] }; // Checks if `issue` exists in the array
//         }
//         // Count the total number of appointments for the given date (and status if provided)
//         const totalCount = await AppointmentModel.countDocuments(matchFilter);

//         // Calculate total pages
//         const totalPages = Math.ceil(totalCount / limit);

//         // Retrieve appointments with pagination and grouping by time
//         const appointments = await AppointmentModel.aggregate([
//             {
//                 $match: matchFilter // Apply the date and status filter
//             },
//             {
//                 $group: {
//                     _id: { time: "$time" }, // Group by time
//                     appointments: { $push: "$$ROOT" }, // Push all appointments into the group
//                     count: { $sum: 1 } // Count the number of appointments per time slot
//                 }
//             },
//             {
//                 $sort: { "_id.time": 1 } // Sort by time (ascending)
//             },
//             {
//                 $skip: skip // Apply pagination skip
//             },
//             {
//                 $limit: limit // Apply pagination limit
//             }
//         ]);

//         // If no appointments are found
//         if (!appointments || appointments.length === 0) {
//             return {
//                 success: false,
//                 message: "No appointments available for this date!",
//                 status: 409,
//             };
//         }

//         // Format the dateOfAppointment in the desired format for each appointment
//         const updatedAppointments = appointments.map(group => {
//             group.appointments = group.appointments.map(appointment => {
//                 appointment.dateOfAppointment = formatDate(appointment.dateOfAppointment);
//                 return appointment;
//             });
//             return group;
//         });

//         // Return the response with appointment data, total count, total pages, and current page
//         return {
//             success: true,
//             message: "Appointments retrieved successfully",
//             appointmentData: updatedAppointments,
//             totalCount, // Total number of appointments
//             totalPages, // Total pages for pagination
//             currentPage: page, // Current page
//             status: 200,
//         };
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }



// ================== get all appointments Without Date ==================
async function getAllappointments(page, limit, date, status, issue) {
    try {
        // Parse and set defaults
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Date range setup
        const inputDate = new Date(date);
        const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

        // Base match filter
        const matchFilter = {
            dateOfAppointment: { $gte: startOfDay, $lt: endOfDay },
            isDummy: false
        };

        if (status) {
            matchFilter.status = status.toLowerCase();
        }

        if (issue) {
            matchFilter.issue = { $in: [issue] };
        }

        // Run aggregation with $facet to get both paginated data and counts
        const result = await AppointmentModel.aggregate([
            { $match: matchFilter },

            // Lookup billing info
            {
                $lookup: {
                    from: "finalbillings",
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },
            {
                $addFields: {
                    billingLabel: {
                        $cond: {
                            if: { $gt: [{ $size: "$billingData" }, 0] },
                            then: "F",
                            else: "N"
                        }
                    }
                }
            },

            {
                $facet: {
                    groupedAppointments: [
                        {
                            $group: {
                                _id: { time: "$time" },
                                appointments: { $push: "$$ROOT" },
                                count: { $sum: 1 }
                            }
                        },
                        { $sort: { "_id.time": 1 } },
                        { $skip: skip },
                        { $limit: limit }
                    ],

                    statusCounts: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 }
                            }
                        }
                    ]
                }
            }
        ]);

        const appointments = result[0]?.groupedAppointments || [];
        const statusCounts = result[0]?.statusCounts || [];

        if (!appointments.length) {
            return {
                success: false,
                message: "No appointments available for this date!",
                status: 409,
            };
        }

        // Initialize counts
        let totalCount = 0;
        let pendingCount = 0;
        let confirmCount = 0;

        for (const item of statusCounts) {
            totalCount += item.count;
            if (item._id === "pending") pendingCount = item.count;
            if (item._id === "confirm") confirmCount = item.count;
        }

        // Format appointment date
        const updatedAppointments = appointments.map(group => {
            group.appointments = group.appointments.map(appointment => {
                appointment.dateOfAppointment = formatDate(appointment.dateOfAppointment);
                return appointment;
            });
            return group;
        });

        // Final response
        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointmentData: updatedAppointments,
            totalCount,
            pendingCount,
            confirmCount,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: page,
            status: 200
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// async function getAllappointment(page, limit, date, status, issue) {
//     try {
//         // Parse and set defaults for page and limit
//         page = Math.max(parseInt(page, 10), 1);
//         limit = Math.max(parseInt(limit, 10), 1);
//         const skip = (page - 1) * limit;

//         // Define match filter for date and optional status
//         const matchFilter = {};

//         if (date) {
//             const inputDate = new Date(date);
//             const startOfDay = new Date(Date.UTC(inputDate.getUTCFullYear(), inputDate.getUTCMonth(), inputDate.getUTCDate(), 0, 0, 0));
//             const endOfDay = new Date(Date.UTC(inputDate.getUTCFullYear(), inputDate.getUTCMonth(), inputDate.getUTCDate(), 23, 59, 59, 999));


//             matchFilter.dateOfAppointment = {
//                 $gte: startOfDay,
//                 $lt: endOfDay,
//             };
//         }

//         // If status is provided, add it to the match filter
//         if (status) {
//             matchFilter.status = status.toLowerCase();
//         }

//         if (issue) {
//             matchFilter.issue = { $in: [issue] }; // Checks if `issue` exists in the array
//         }

//         // Count the total number of appointments for the given filters
//         const totalCount = await AppointmentModel.countDocuments(matchFilter);
//         const totalPages = Math.ceil(totalCount / limit);

//         // Retrieve appointments with pagination and grouping by date and time
//         const uniqueAppointments = await AppointmentModel.aggregate([
//             { $match: matchFilter }, // Apply the date and status filter
//             {
//                 $group: {
//                     _id: {
//                         date: { $dateToString: { format: "%Y-%m-%d", date: "$dateOfAppointment" } }, // Group by date
//                         time: "$time"
//                     },
//                     appointments: { $push: "$$ROOT" },
//                     count: { $sum: 1 }
//                 }
//             },
//             {
//                 $sort: { "_id.date": 1, "_id.time": 1 } // Sort by date and time
//             },
//             {
//                 $skip: skip // Apply pagination skip
//             },
//             {
//                 $limit: limit // Apply pagination limit
//             }
//         ]);

//         // If no appointments are found
//         if (uniqueAppointments.length === 0) {
//             return {
//                 success: false,
//                 message: "No appointments available!",
//                 status: 409,
//             };
//         }

//         // Return the response with appointment data
//         return {
//             success: true,
//             message: "Appointments retrieved successfully",
//             appointmentData: uniqueAppointments,
//             totalCount,
//             totalPages,
//             currentPage: page,
//             status: 200,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }
async function getAllappointment(page, limit, date, status, issue) {
    try {
        // Parse and set defaults
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Define match filter
        const matchFilter = { isDummy: false };

        if (date) {
            const inputDate = new Date(date);
            const startOfDay = new Date(Date.UTC(inputDate.getUTCFullYear(), inputDate.getUTCMonth(), inputDate.getUTCDate(), 0, 0, 0));
            const endOfDay = new Date(Date.UTC(inputDate.getUTCFullYear(), inputDate.getUTCMonth(), inputDate.getUTCDate(), 23, 59, 59, 999));
            matchFilter.dateOfAppointment = { $gte: startOfDay, $lt: endOfDay };
        }

        if (status) {
            matchFilter.status = status.toLowerCase();
        }

        if (issue) {
            matchFilter.issue = { $in: [issue] };
        }

        // Aggregate with $facet to get both grouped data and counts
        const result = await AppointmentModel.aggregate([
            { $match: matchFilter },

            {
                $lookup: {
                    from: "finalbillings",
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },
            {
                $addFields: {
                    billingLabel: {
                        $cond: { if: { $gt: [{ $size: "$billingData" }, 0] }, then: "F", else: "N" }
                    }
                }
            },

            {
                $facet: {
                    groupedAppointments: [
                        {
                            $group: {
                                _id: {
                                    date: { $dateToString: { format: "%Y-%m-%d", date: "$dateOfAppointment" } },
                                    time: "$time"
                                },
                                appointments: { $push: "$$ROOT" },
                                count: { $sum: 1 }
                            }
                        },
                        { $sort: { "_id.date": 1, "_id.time": 1 } },
                        { $skip: skip },
                        { $limit: limit }
                    ],
                    statusCounts: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 }
                            }
                        }
                    ],
                    totalCount: [
                        { $count: "count" }
                    ]
                }
            }
        ]);

        const appointments = result[0]?.groupedAppointments || [];
        const statusCounts = result[0]?.statusCounts || [];
        const totalCount = result[0]?.totalCount[0]?.count || 0;
        const totalPages = Math.ceil(totalCount / limit);

        // Extract pending & confirm counts
        let pendingCount = 0;
        let confirmCount = 0;

        for (const item of statusCounts) {
            if (item._id === "pending") pendingCount = item.count;
            if (item._id === "confirm") confirmCount = item.count;
        }

        if (appointments.length === 0) {
            return {
                success: false,
                message: "No appointments available!",
                status: 409
            };
        }

        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointmentData: appointments,
            totalCount,
            pendingCount,
            confirmCount,
            totalPages,
            currentPage: page,
            status: 200
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500
        };
    }
}



// ============= get appointment by id ===================
// async function getAppointmentById(appointmentId, req) {
//     try {
//         const appointment = await AppointmentModel.findById(appointmentId);

//         if (!appointment) {
//             return {
//                 success: false,
//                 message: "APPOINTMENT NOT FOUND!",
//                 status: 404, appointmentId
//             };
//         }

//         const patient = await PatientModel.findById(appointment.patientId);
//         if (!patient) {
//             return {
//                 success: false,
//                 message: "PATIENT NOT FOUND!",
//                 status: 404,
//             }
//         }

//         const finalBillingData = await finalbillingModel.findOne({patientId:appointment.patientId})
//         if(!finalBillingData){
//             return{
//                 success:false,
//                 message:"FINAL BILLING DATA NOT FOUND",
//                 status:404,
//             }
//         }

//         // Determine base URL dynamically
//         const baseUrl = req ? `${req.protocol}://${req.get('host')}` : process.env.BASE_URL;

//         // Construct the full image URL
//         // const patientImageUrl = patient?.photo ? `${baseUrl}/${patient.photo}` : null;
//         const patientImageUrl = patient?.photo ? `${patient.photo}` : null;


//         // const cnvttotalamount  = parseInt(finalBillingData.totalAmount);
//         // const cnvtpaidamount = parseInt(finalBillingData.paidAmount);
//         // const dueAmount = cnvttotalamount-cnvtpaidamount;
//         // console.log("dueAmount",dueAmount);
//         // console.log("finalBillingData.paidAmount",finalBillingData);

//         // console.log("cnvttotalamount",cnvttotalamount);
//         // console.log("cnvtpaidamount".cnvtpaidamount);



//         const appointmentData = {
//             ...appointment.toJSON(),
//             patientImage: patientImageUrl,
//             patientcode: patient.patientcode,
//             // dueAmount
//         };

//         return {
//             success: true,
//             message: "APPOINTMENT GET SUCCESSFULLY",
//             appointmentData: appointmentData,
//             status: 200,
//         };
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function getAppointmentById(appointmentId, req) {
    try {
        const appointment = await AppointmentModel.findById(appointmentId);

        if (!appointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT FOUND!",
                status: 404,
                appointmentId
            };
        }

        let patient = await PatientModel.findById(appointment.patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(appointment.patientId);
        }
        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT FOUND!",
                status: 404,
            };
        }

        // Fetch all consultant billings related to this patient (type 'ALL')
        const billings = await consultantBillingModel.find({ patientId: appointment.patientId, isenabled: 1 });

        // if (billings.length === 0) {
        //     return {
        //         success: false,
        //         message: "NO BILLINGS FOUND FOR PATIENT",
        //         status: 404,
        //     };
        // }

        // Fetch final billing data related to these billings
        const finalBillingData = await finalbillingModel.find({
            billIds: { $in: billings.map(billing => billing._id) }, // Match billIds with the consultant billing IDs
            patientId: appointment.patientId  // Ensure the patientId matches
        });

        // Utility function to sanitize and convert strings to numbers
        const sanitizeToNumber = (value) => {
            if (typeof value === 'string') {
                value = value.replace(/[^\d.-]/g, '');
            }
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        // Initialize pending amount counter
        let totalPendingAmountSum = 0;

        // Calculate the total pending amount sum
        finalBillingData.forEach(finalBilling => {
            const totalAmount = sanitizeToNumber(finalBilling.totalAmount);
            const paidAmount = sanitizeToNumber(finalBilling.paidAmount);
            const pendingAmount = totalAmount - paidAmount;
            totalPendingAmountSum += pendingAmount;  // Add pending amount to the sum
        });

        // Determine base URL dynamically
        const baseUrl = req ? `${req.protocol}://${req.get('host')}` : process.env.BASE_URL;

        // Construct the full image URL
        const patientImageUrl = patient?.photo ? `${patient.photo}` : null;

        // Prepare the response object
        const appointmentData = {
            ...appointment.toJSON(),
            patientImage: patientImageUrl,
            patientcode: patient.patientcode,
            totalPendingAmountSum: totalPendingAmountSum.toFixed(0)  // Add total pending amount sum to the response
        };

        return {
            success: true,
            message: "APPOINTMENT GET SUCCESSFULLY",
            appointmentData: appointmentData,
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

//for fecth each appoinemnt by te patient
async function getAppointmentByPatientId(patientId, req) {
    try {
        const appointment = await AppointmentModel.findOne({ patientId }).sort({ createdAt: -1 });

        if (!appointment) {
            return {
                success: false,
                message: "APPOINTMENT NOT FOUND!",
                status: 404,
            };
        }

        let patient = await PatientModel.findById(patientId);
        if (!patient) {
            patient = await PatientDetailModel.findById(patientId);
        }

        if (!patient) {
            return {
                success: false,
                message: "PATIENT NOT FOUND!",
                status: 404,
            };
        }

        const billings = await consultantBillingModel.find({ patientId, isenabled: 1 });

        const finalBillingData = await finalbillingModel.find({
            billIds: { $in: billings.map(b => b._id) },
            patientId,
        });

        const sanitizeToNumber = (value) => {
            if (typeof value === 'string') value = value.replace(/[^\d.-]/g, '');
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        let totalPendingAmountSum = 0;
        finalBillingData.forEach(finalBilling => {
            const totalAmount = sanitizeToNumber(finalBilling.totalAmount);
            const paidAmount = sanitizeToNumber(finalBilling.paidAmount);
            const pendingAmount = totalAmount - paidAmount;
            totalPendingAmountSum += pendingAmount;
        });

        const patientImageUrl = patient?.photo ? `${patient.photo}` : null;

        const appointmentData = {
            ...appointment.toJSON(),
            patientImage: patientImageUrl,
            patientcode: patient.patientcode,
            totalPendingAmountSum: totalPendingAmountSum.toFixed(0),
        };

        return {
            success: true,
            message: "APPOINTMENT FETCHED SUCCESSFULLY",
            appointmentData,
            status: 200,
        };
    } catch (error) {
        console.error("Service Error:", error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}



// ======== Count Appoinment By Date ==========


async function countAppointments(date) {
    try {
        // Set start and end of the day in UTC for the given date
        const inputDate = new Date(date);
        const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

        const total = await AppointmentModel.countDocuments({
            dateOfAppointment: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        });


        // Count confirmed appointments
        const confirmed = await AppointmentModel.countDocuments({
            status: 'confirm',
            dateOfAppointment: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        });

        // Count pending appointments
        const pending = await AppointmentModel.countDocuments({
            status: 'pending',
            dateOfAppointment: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        });

        return {
            success: true,
            message: "TOTAL APPOINTMENTS COUNTED SUCCESSFULLY",
            Total: total,
            Confirmed: confirmed,
            Pending: pending,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500
        };
    }
}

// ============ Count All Appoinment ============
async function countAllAppointments() {
    try {

        const total = await AppointmentModel.countDocuments();

        const confirmed = await AppointmentModel.countDocuments({ status: 'confirm' });

        const pending = await AppointmentModel.countDocuments({ status: 'pending' });

        return {
            success: true,
            message: "TOTAL APPOINTMENTS COUNTED SUCCESSFULLY",
            Total: total,
            Confirmed: confirmed,
            Pending: pending,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500
        };
    }
}

// ========== Search All Appointmnets ==========
// async function searchAppointment(page, limit, searchQuery, startDate, endDate) {
//     try {
//         // Pagination setup
//         page = Math.max(parseInt(page, 10), 1);
//         limit = Math.max(parseInt(limit, 10), 1);
//         const skip = (page - 1) * limit;

//         // Build the search filter
//         let searchFilter = { $and: [] };

//         // If searchQuery is provided, apply search conditions for phoneNumber
//         if (searchQuery) {
//             const searchConditions = {
//                 phoneNumber: { $regex: searchQuery, $options: 'i' }
//             };
//             searchFilter.$and.push(searchConditions);
//         }

//         // If startDate or endDate is provided, apply date filter on dateOfAppointment field
//         if (startDate || endDate) {
//             let dateFilter = {};
//             if (startDate) {
//                 dateFilter.$gte = new Date(startDate);
//             }
//             if (endDate) {
//                 let endDateAdjusted = new Date(endDate);
//                 endDateAdjusted.setHours(23, 59, 59, 999); // Include the entire end date day
//                 dateFilter.$lte = endDateAdjusted;
//             }
//             console.log("DateofAppointment : datefilter ",dateFilter)
//             searchFilter.$and.push({ dateOfAppointment: dateFilter });
//         }

//         // If no search filters are applied, remove the $and key
//         if (searchFilter.$and.length === 0) {
//             searchFilter = {};
//         }

//         // Count total number of matching documents
//         const total = await AppointmentModel.countDocuments(searchFilter);

//         // Find appointments based on the filter, skip, and limit
//         const appointments = await AppointmentModel.find(searchFilter)
//             .skip(skip)
//             .limit(limit);

//         // If no appointments found, return 404
//         if (appointments.length === 0) {
//             return {
//                 success: false,
//                 message: "No appointments found matching your search criteria.",
//                 status: 404,
//             };
//         }

//         // Return successful response with pagination and appointment data
//         return {
//             success: true,
//             message: "APPOINTMENTS RETRIEVED SUCCESSFULLY",
//             AppointmentData: appointments,
//             totalCount: total,
//             totalPages: Math.ceil(total / limit),
//             currentPage: page,
//             status: 200,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function searchAppointment(page, limit, searchQuery, startDate, endDate, issue) {
    try {
        // Pagination setup
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Build the search filter
        let searchFilter = { $and: [] };

        // If searchQuery is provided, apply search conditions for phoneNumber
        if (searchQuery) {
            const searchConditions = {
                phoneNumber: { $regex: searchQuery, $options: 'i' }
            };
            searchFilter.$and.push(searchConditions);
        }

        // If startDate or endDate is provided, apply date filter on dateOfAppointment field
        if (startDate || endDate) {
            let dateFilter = {};
            if (startDate) {
                dateFilter.$gte = new Date(new Date(startDate).setUTCHours(0, 0, 0, 0)); // Set to UTC start of the day
            }
            if (endDate) {
                dateFilter.$lte = new Date(new Date(endDate).setUTCHours(23, 59, 59, 999)); // Set to UTC end of the day
            }
            searchFilter.$and.push({ dateOfAppointment: dateFilter });
        }

        if (issue) {
            searchFilter.$and.push({ issue: { $in: [issue] } })
        }

        // If no search filters are applied, remove the $and key
        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        // Count total number of matching documents
        const total = await AppointmentModel.countDocuments(searchFilter);

        // Find appointments based on the filter, skip, and limit
        const appointments = await AppointmentModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        // If no appointments found, return 404
        if (appointments.length === 0) {
            return {
                success: false,
                message: "No appointments found matching your search criteria.",
                status: 404,
            };
        }

        // Group appointments by date and time
        const groupedAppointments = appointments.reduce((acc, appointment) => {
            const dateKey = appointment.dateOfAppointment.toISOString().split('T')[0]; // Get date part
            const timeKey = appointment.time; // Extract the time for grouping

            const existingGroup = acc.find(group => group._id.date === dateKey && group._id.time === timeKey);

            if (existingGroup) {
                existingGroup.appointments.push(appointment);
                existingGroup.count += 1;
            } else {
                acc.push({
                    _id: { date: dateKey, time: timeKey },
                    appointments: [appointment],
                    count: 1
                });
            }

            return acc;
        }, []);

        // Return successful response with pagination and appointment data
        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointmentData: groupedAppointments,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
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

// ========== Genrate Slip ==========
async function genrateSlip(appointmentId) {
    try {

        const existingData = await AppointmentModel.findById(appointmentId)

        if (!existingData) {
            return {
                message: "DATA NOT FOUND",
                status: 404
            }
        }

        let patientData = await PatientModel.findById(existingData.patientId)
        if (!patientData) {
            patientData = await PatientDetailModel.findById(existingData.patientId);
        }
        if (!patientData) {
            return {
                message: "Patient Data Not Found",
                status: 404
            }
        }
        const finaldata = {
            firstName: existingData.firstName,
            lastName: existingData.lastName,
            doctor: existingData.doctor,
            phoneNumber: existingData.phoneNumber,
            barcode: patientData.barcode,
            area: patientData.area,
            patientcode: patientData.patientcode,
            dateOfBirth: patientData.dateOfBirth,
            fileDate: patientData.createdAt,
            gender: patientData.gender,
            referance: patientData.reference
        }
        return {
            success: true,
            message: "Slip Genrate Successfully",
            SlipData: finaldata,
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

//============ date wise search ===================
async function datewiseSearch(page, limit, date, searchQuery, issue) {
    console.log("🚀 ~ datewiseSearch ~ page, limit, date, searchQuery, issue:", page, limit, date, searchQuery, issue);

    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const searchDate = new Date(date);
        const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));

        const filter = {
            $and: [
                {
                    $or: [
                        { phoneNumber: { $regex: searchQuery, $options: 'i' } },
                        { firstName: { $regex: searchQuery, $options: 'i' } },
                        { lastName: { $regex: searchQuery, $options: 'i' } },
                        {
                            $expr: {
                                $regexMatch: {
                                    input: { $concat: ["$firstName", " ", "$lastName"] },
                                    regex: searchQuery,
                                    options: "i"
                                }
                            }
                        }
                    ]
                },
                {
                    dateOfAppointment: {
                        $gte: startOfDay,
                        $lt: endOfDay
                    }
                }
            ]
        };

        if (issue) {
            filter.issue = { $in: [issue] };
        }

        // Aggregate pipeline to fetch appointments with "F/N" label
        const appointments = await AppointmentModel.aggregate([
            { $match: filter }, // Filter appointments

            // Lookup `finalBilling` to check if patientId exists
            {
                $lookup: {
                    from: "finalbillings", // Collection name
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },

            // Add "F" (found) or "N" (not found) label
            {
                $addFields: {
                    billingLabel: {
                        $cond: { if: { $gt: [{ $size: "$billingData" }, 0] }, then: "F", else: "N" }
                    }
                }
            },

            // Project necessary fields
            {
                $project: {
                    _id: 1,
                    firstName: 1,
                    lastName: 1,
                    phoneNumber: 1,
                    dateOfAppointment: 1,
                    time: 1,
                    issue: 1,
                    billingLabel: 1,
                    bookingType: 1,
                    branch: 1,
                    doctor: 1,
                    doctorEmail: 1,
                    status: 1,

                }
            },

            // Apply pagination
            { $skip: skip },
            { $limit: limit }
        ]);

        // Count total matching records for pagination
        const totalRecords = await AppointmentModel.countDocuments(filter);

        if (appointments.length === 0) {
            return {
                success: false,
                message: "No Appointments found matching your search criteria.",
                status: 404,
            };
        }

        // Grouping appointments by date and time
        const groupedAppointments = appointments.reduce((acc, curr) => {
            const appointmentDate = new Date(curr.dateOfAppointment);
            const date = appointmentDate.toISOString().split('T')[0]; // Extract date
            const time = curr.time; // Assuming you have the time field

            const key = `${date}_${time}`; // Group by both date and time

            if (!acc[key]) {
                acc[key] = {
                    _id: { date, time },
                    appointments: [],
                    count: 0
                };
            }

            acc[key].appointments.push(curr);
            acc[key].count += 1;

            return acc;
        }, {});

        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointmentData: Object.values(groupedAppointments),
            totalCount: totalRecords,
            totalPages: Math.ceil(totalRecords / limit),
            currentPage: page,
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




// ================== Search All Appointments Without Date ==================
async function searchAppointmentWithoutDate(page, limit, searchQuery, issue) {
    try {
        // Parse and validate page and limit values
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Define search conditions for multiple fields
        const searchCondition = {
            $or: [
                { phoneNumber: { $regex: searchQuery, $options: 'i' } },
                { firstName: { $regex: searchQuery, $options: 'i' } },
                { lastName: { $regex: searchQuery, $options: 'i' } },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: searchQuery,
                            options: "i"
                        }
                    }
                }
            ]
        };

        // Apply issue filter if provided
        if (issue) {
            searchCondition.issue = { $in: [issue] };
        }

        // Aggregate pipeline to apply "F/N" label based on `patientId` lookup
        const appointments = await AppointmentModel.aggregate([
            { $match: searchCondition }, // Filter appointments based on search condition

            // Lookup `finalBilling` to check if patientId exists
            {
                $lookup: {
                    from: "finalbillings", // Match collection name
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },

            // Add "F" (found) or "N" (not found) label
            {
                $addFields: {
                    billingLabel: {
                        $cond: { if: { $gt: [{ $size: "$billingData" }, 0] }, then: "F", else: "N" }
                    }
                }
            },

            // Project only necessary fields (optional for optimization)
            {
                $project: {
                    _id: 1,
                    firstName: 1,
                    lastName: 1,
                    phoneNumber: 1,
                    dateOfAppointment: 1,
                    time: 1,
                    issue: 1,
                    billingLabel: 1,
                    status: 1,
                    remark: 1
                }
            },

            // Apply pagination
            { $skip: skip },
            { $limit: limit }
        ]);

        // Count total matching records for pagination
        const totalRecords = await AppointmentModel.countDocuments(searchCondition);

        // If no appointments are found
        if (appointments.length === 0) {
            return {
                success: false,
                message: "No Appointments found matching your search criteria.",
                status: 404,
            };
        }

        // Prepare appointment data without grouping by date
        const appointmentData = appointments.map(appointment => ({
            _id: {
                date: new Date(appointment.dateOfAppointment).toISOString().split('T')[0],
                time: appointment.time
            },
            appointments: [appointment],
            count: 1
        }));

        // Return structured response with pagination details
        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointmentData,
            totalCount: totalRecords,
            totalPages: Math.ceil(totalRecords / limit),
            currentPage: page,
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


// ========== Docter wise appointments ==========
async function doctorWiseAppointment(page, limit, doctorId, date, issue, search) {
    try {
        // Check if doctor exists
        const doctor = await AuthModel.findById(doctorId);
        if (!doctor) {
            return {
                success: false,
                message: "Doctor not found",
                status: 404,
            };
        }

        // Parse and validate page/limit
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Set date range (start and end of the selected day)
        const startOfDay = new Date(date);
        startOfDay.setUTCHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setUTCHours(23, 59, 59, 999);

        // Build match filters
        const matchFilter = {
            doctorId: doctorId,
            dateOfAppointment: { $gte: startOfDay, $lt: endOfDay },
        };

        // Apply issue filter if provided
        if (issue) {
            matchFilter.issue = { $in: [issue] };
        }

        // Apply search filter if provided
        if (search) {
            matchFilter.$or = [
                { phoneNumber: { $regex: search, $options: "i" } },
                { firstName: { $regex: search, $options: "i" } },
                { lastName: { $regex: search, $options: "i" } },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: search,
                            options: "i"
                        }
                    }
                }
            ];
        }

        // Count total matching records
        const total = await AppointmentModel.countDocuments(matchFilter);

        // Aggregate appointments with F/N label and filters
        const appointments = await AppointmentModel.aggregate([
            { $match: matchFilter }, // Apply filters

            // Lookup `finalBilling` to check if patientId exists
            {
                $lookup: {
                    from: "finalbillings",
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },

            // Add "F" (found) or "N" (not found) label
            {
                $addFields: {
                    billingLabel: {
                        $cond: { if: { $gt: [{ $size: "$billingData" }, 0] }, then: "F", else: "N" }
                    }
                }
            },

            // Apply pagination
            { $skip: skip },
            { $limit: limit }
        ]);
        const totalAppointments = appointments.length;
        const pendingAppointments = appointments.filter(appointment => appointment.status === "pending").length;
        const confirmAppointments = appointments.filter(appointment => appointment.status === "confirm").length;
        // If no appointments are found
        if (!appointments || appointments.length === 0) {
            return {
                success: false,
                message: "No appointments found",
                status: 404,
            };
        }

        // Return structured response
        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointments,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalCount: total,
            totalAppointments,
            pendingAppointments,
            confirmAppointments,
            status: 200,
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ============ Doctor wise appointment counts ===========

async function doctorWiseAppointmentCounts(doctorId, date) {
    try {
        const doctor = await AuthModel.findById(doctorId);
        if (!doctor) {
            return {
                success: false,
                message: "Doctor not found",
                status: 404,
            };
        }

        const startOfDay = new Date(date);
        startOfDay.setUTCHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setUTCHours(23, 59, 59, 999);

        const doctorMail = doctor.email;

        const totalAppointments = await AppointmentModel.countDocuments({
            doctorId: doctorId,
            dateOfAppointment: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        const confirmedAppointments = await AppointmentModel.countDocuments({
            doctorId: doctorId,
            dateOfAppointment: {
                $gte: startOfDay,
                $lte: endOfDay
            }, status: 'confirm'
        });

        const pendingAppointments = await AppointmentModel.countDocuments({
            doctorId: doctorId,
            dateOfAppointment: {
                $gte: startOfDay,
                $lte: endOfDay
            }, status: 'pending'
        });

        return {
            success: true,
            message: "Appointment counts retrieved successfully",
            counts: {
                total: totalAppointments,
                confirmed: confirmedAppointments,
                pending: pendingAppointments
            },
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function pendingConfirmAppointments(dateOfAppointment, startDate, endDate, status, searchQuery, page, limit) {
    try {
        let query = {};

        // Date filter
        if (dateOfAppointment) {
            const startOfDay = new Date(new Date(dateOfAppointment).setHours(0, 0, 0, 0));
            const endOfDay = new Date(new Date(dateOfAppointment).setHours(23, 59, 59, 999));
            query.dateOfAppointment = { $gte: startOfDay, $lt: endOfDay };
        }

        // Date range filter
        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setHours(0, 0, 0, 0));
            const end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
            query.dateOfAppointment = { $gte: start, $lt: end };
        }

        // Status filter
        if (status) {
            query.status = status;
        }

        // Search filter
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            query.$or = [
                { firstName: regex },
                { lastName: regex },
                { phoneNumber: regex },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: searchQuery,
                            options: "i"
                        }
                    }
                }
            ];
        }

        const skip = (page - 1) * limit;

        const [appointments, totalRecords] = await Promise.all([
            AppointmentModel.find(query)
                .populate({
                    path: 'appointmentBookedBy',
                    model: 'auth',
                    select: 'name'
                })
                .sort({ dateOfAppointment: -1 })
                .skip(skip)
                .limit(limit),
            AppointmentModel.countDocuments(query)
        ]);

        return {
            success: true,
            status: 200,
            appointments,
            totalCount: totalRecords,
            currentPage: page,
            totalPages: Math.ceil(totalRecords / limit),
            message: appointments.length > 0 ? "Appointments fetched successfully." : "No appointments found."
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

// ========= pendingConfirmAppointments Export ============
async function pendingConfirmAppointmentsExport(dateOfAppointment, startDate, endDate, status, searchQuery) {
    try {
        let query = {};

        // Date filter
        if (dateOfAppointment) {
            const startOfDay = new Date(new Date(dateOfAppointment).setHours(0, 0, 0, 0));
            const endOfDay = new Date(new Date(dateOfAppointment).setHours(23, 59, 59, 999));
            query.dateOfAppointment = { $gte: startOfDay, $lt: endOfDay };
        }

        // Date range filter
        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setHours(0, 0, 0, 0));
            const end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
            query.dateOfAppointment = { $gte: start, $lt: end };
        }

        // Status filter
        if (status) {
            query.status = status;
        }

        // Search filter
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            query.$or = [
                { firstName: regex },
                { lastName: regex },
                { phoneNumber: regex },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: searchQuery,
                            options: "i"
                        }
                    }
                }
            ];
        }

        const appointments = await AppointmentModel.find(query)
            .populate({
                path: 'appointmentBookedBy',
                model: 'auth',
                select: 'name'
            })
            .sort({ dateOfAppointment: -1 });

        return {
            success: true,
            status: 200,
            appointments,
            totalCount: appointments.length,
            message: appointments.length > 0 ? "Appointments fetched successfully." : "No appointments found."
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}



// async function getAppointmentByPatientId(patientId, req) {
//     console.log("Looking up appointment for patientId:", patientId);

//     try {
//       const appointment = await AppointmentModel.findOne({ patientId }).sort({ createdAt: -1 });

//       if (!appointment) {
//         return {
//           success: false,
//           message: "No Appointments for this Patient",
//           status: 404,
//         };
//       }

//       console.log("appointment found?", appointment);

//       return {
//         success: true,
//         appointmentData: appointment,
//         status: 200,
//       };
//     } catch (error) {
//       console.error('Error:', error);
//       return {
//         success: false,
//         message: "Internal Server Error",
//         status: 500,
//       };
//     }
//   }

async function doctorWiseAllAppointment(page, limit, doctorId, date, searchValue, issue) {
    try {
        // Check if doctor exists
        const doctor = await AuthModel.findById(doctorId);
        if (!doctor) {
            return {
                success: false,
                message: "Doctor not found",
                status: 404,
            };
        }

        // Parse and validate pagination parameters
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Initialize match filter
        let matchFilter = { doctorId };

        // Add date filter if provided
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setUTCHours(23, 59, 59, 999);

            matchFilter.dateOfAppointment = { $gte: startOfDay, $lte: endOfDay };
        }

        // Add issue filter if provided
        if (issue) {
            matchFilter.issue = { $in: [issue] };
        }

        // Add search filter if provided
        if (searchValue) {
            matchFilter.$or = [
                { phoneNumber: { $regex: searchValue, $options: "i" } },
                { firstName: { $regex: searchValue, $options: "i" } },
                { lastName: { $regex: searchValue, $options: "i" } },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: searchValue,
                            options: "i"
                        }
                    }
                }
            ];
        }

        // Count total matching appointments
        const total = await AppointmentModel.countDocuments(matchFilter);

        // Aggregate appointments with F/N label and filters
        const appointments = await AppointmentModel.aggregate([
            { $match: matchFilter }, // Apply filters

            // Lookup `finalBilling` to check if patientId exists
            {
                $lookup: {
                    from: "finalbillings",
                    localField: "patientId",
                    foreignField: "patientId",
                    as: "billingData"
                }
            },

            // Add "F" (found) or "N" (not found) label
            {
                $addFields: {
                    billingLabel: {
                        $cond: { if: { $gt: [{ $size: "$billingData" }, 0] }, then: "F", else: "N" }
                    }
                }
            },

            // Apply pagination
            { $skip: skip },
            { $limit: limit }
        ]);

        // If no appointments found
        if (!appointments || appointments.length === 0) {
            return {
                success: false,
                message: "Appointments not found",
                status: 404,
            };
        }

        // Get counts for pending and confirmed appointments
        const pendingCount = await AppointmentModel.countDocuments({
            ...matchFilter,
            status: "pending"
        });

        const confirmCount = await AppointmentModel.countDocuments({
            ...matchFilter,
            status: "confirm"
        });

        return {
            success: true,
            message: "Appointments retrieved successfully",
            appointments,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalCount: total,
            pendingCount,  // Include pending count
            confirmCount,  // Include confirm count
            status: 200,
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}








module.exports = { addAppointment, updateAppointment, appointmentByDoctors, getAppointmentByDoctors, doctorAppointmentUpdate, deleteAppointment, verifyOtp, confirmAppointment, getAllappointments, getAllappointment, searchAppointmentWithoutDate, getAppointmentById, countAppointments, searchAppointment, genrateSlip, datewiseSearch, doctorWiseAppointment, doctorWiseAppointmentCounts, countAllAppointments, pendingConfirmAppointments, pendingConfirmAppointmentsExport, getAppointmentByPatientId, doctorWiseAllAppointment };
