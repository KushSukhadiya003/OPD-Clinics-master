const authModel = require('../../models/auth/authModel');
const appointment = require('../../models/Receptionist/AppointmentModel');
const appointmentModel = require('../../models/Receptionist/AppointmentModel');

//========= Add feedback ===============
const appointmentByDoctor = async (patientId, page, limit) => {
    try {
        const options = {
            page: page,
            limit: limit,
        };

        const appointment = await appointmentModel.find({ patientId })
            .skip((options.page - 1) * options.limit) // Calculate how many documents to skip
            .limit(options.limit) // Limit the number of documents returned
            .exec();

        const totalAppointments = await appointmentModel.countDocuments({ patientId }); // Get total count

        if (appointment.length === 0) {
            return {
                success: false,
                message: 'No appointment found',
                status: 404
            }
        }

        return {
            success: true,
            message: "Appointment data retrieved successfully",
            appointmentData: appointment,
            totalCount: totalAppointments, // Include total count for pagination
            totalPages: Math.ceil(totalAppointments / limit), // Calculate total pages
            currentPage: page, // Current page number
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
};


module.exports = { appointmentByDoctor }