const AppointmentModel = require('../../models/Receptionist/AppointmentModel');
const leadModel = require('../../models/Receptionist/PatientDetailModel');
const patientModel = require('../../models/Receptionist/patientModel');
const ProblemModel = require('../../models/master/master.problem.model');
const DiagnosisModel = require('../../models/master/master.diagnosis.model');
const BranchModel = require('../../models/master/master.branch.model');
const ServiceModel = require('../../models/master/master.service.model');
const PackageModel = require('../../models/master/master.packege.model');
const AuthModel = require('../../models/auth/authModel');
const finalbillingModel = require('../../models/Billing/finalBilling');
const billingServices = require('../../services/Billing/consultant');
async function fileCreatedOrNotCounts(date, startDate, endDate) {
    try {
        let query = {}; // Default query to retrieve all records

        if (startDate && endDate) {
            const filterDateStart = new Date(startDate);
            const filterDateEnd = new Date(endDate);

            const startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
            const endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));

            query = {
                createdAt: {
                    $gte: startOfDay,
                    $lt: endOfDay,
                },
            };
        } else if (date) {
            const filterDate = new Date(date);
            const startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
            const endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));

            query = {
                createdAt: {
                    $gte: startOfDay,
                    $lt: endOfDay,
                },
            };
        }

        // Aggregation for `fileCreate: true`
        const createdFiles = await leadModel.aggregate([
            {
                $match: query,
            },
            {
                $lookup: {
                    from: "appointments",
                    localField: "_id",
                    foreignField: "patientId",
                    as: "patientDetail",
                },
            },
            {
                $unwind: {
                    path: "$patientDetail",
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $match: {
                    "patientDetail.status": "confirm",
                },
            },
            {
                $group: {
                    _id: "$_id",
                    patient: { $first: "$$ROOT" },
                },
            },
            {
                $replaceRoot: { newRoot: "$patient" },
            },
        ]);

        // Aggregation for `fileCreate: false`
        const notCreatedFiles = await leadModel.aggregate([
            {
                $match: query,
            },
            {
                $lookup: {
                    from: "appointments",
                    localField: "_id",
                    foreignField: "patientId",
                    as: "patientDetail",
                },
            },
            {
                $unwind: {
                    path: "$patientDetail",
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $group: {
                    _id: "$_id",
                    patient: { $first: "$$ROOT" },
                    hasConfirmed: {
                        $sum: {
                            $cond: [{ $eq: ["$patientDetail.status", "confirm"] }, 1, 0],
                        },
                    },
                    totalPending: {
                        $sum: {
                            $cond: [{ $eq: ["$patientDetail.status", "pending"] }, 1, 0],
                        },
                    },
                },
            },
            {
                $match: {
                    hasConfirmed: { $eq: 0 },
                    totalPending: { $gte: 1 },
                },
            },
            {
                $replaceRoot: { newRoot: "$patient" },
            },
        ]);

        return {
            fileCreated: {
                result: createdFiles,
                totalRecord: createdFiles?.length,
            },
            fileNotCreated: {
                result: notCreatedFiles,
                totalRecord: notCreatedFiles?.length,
            },
            message: "Records retrieved successfully.",
            success: true,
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

async function dashboardCounts(date, startDate, endDate) {
    try {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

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

        const todayTotalFollowUp = await leadModel.countDocuments({
            nextFollowUpDate: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        });

        const leadsCount = await leadModel.countDocuments();

        const patientCount = await patientModel.countDocuments();

        const probelmCount = await ProblemModel.countDocuments();

        const diagnosisCount = await DiagnosisModel.countDocuments();

        const branchCount = await BranchModel.countDocuments();

        const serviceCount = await ServiceModel.countDocuments();

        const packageCount = await PackageModel.countDocuments();

        const counselorCount = await AuthModel.countDocuments({ type: 'Counselors' });

        const doctorCount = await AuthModel.countDocuments({ type: 'Doctor' });

        const receptionistCount = await AuthModel.countDocuments({ type: 'Receptionist' });

        const paymentData = await getTodaysReceivedAmount(date, startDate, endDate);

        const todayReceived = await getTodaysReceivedAmount(today);

        const counts = await billingServices.getPeymentReport(date, startDate, endDate);
        const countsfull = await billingServices.getPeymentReport();



        const fileCreatedCount = await fileCreatedOrNotCounts(date, startDate, endDate);

        return {
            success: true,
            message: "COUNTED SUCCESSFULLY",
            totalAppointments,
            confirmedAppointments,
            pendingAppointments,
            leadsCount,
            patientCount,
            probelmCount,
            diagnosisCount,
            branchCount,
            serviceCount,
            packageCount,
            counselorCount,
            doctorCount,
            receptionistCount,
            allbillingAmont: counts.totals.overallTotalAmount,
            allbillingAmontfull: countsfull.totals.overallTotalAmount,

            totalReceived: todayReceived.totalReceived, //
            totalPaid: counts.totals.overallPaidAmount,
            totalPaidfull: countsfull.totals.overallPaidAmount,
            totalRecord: paymentData.totalRecord,
            todayTotalFollowUp,
            totalDueAmountTillToday: counts.totals.overallDueAmount,
            totalDueAmountTillTodayfull: countsfull.totals.overallDueAmount,
            fileCreatedCount,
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

// async function getTodaysReceivedAmount(date, startDate, endDate) {
//     try {
//         const today = new Date();
//         const startOfDay = new Date(today.setUTCHours(0, 0, 0, 0));
//         const endOfDay = new Date(today.setUTCHours(23, 59, 59, 999));

//         // Aggregate from finalbillingModel to get today's payments
//         const result = await finalbillingModel.aggregate([
//             {
//                 $match: {
//                     "history.paymentDate": {
//                         $gte: startOfDay,
//                         $lt: endOfDay
//                     }
//                 }
//             },
//             {
//                 $unwind: "$history"
//             },
//             {
//                 $match: {
//                     "history.paymentDate": {
//                         $gte: startOfDay,
//                         $lt: endOfDay
//                     }
//                 }
//             },
//             {
//                 $lookup: {
//                     from: "consultantbillings", // Adjust the collection name if necessary
//                     localField: "billIds",
//                     foreignField: "_id",
//                     as: "billingDetails"
//                 }
//             },
//             {
//                 $unwind: {
//                     path: "$billingDetails",
//                     preserveNullAndEmptyArrays: true
//                 }
//             },
//             {
//                 $project: {
//                     billNumber: "$billingDetails.billNumber",
//                     totalAmount: "$billingDetails.totalAmount",
//                     serviceName: "$billingDetails.serviceName",
//                     amountReceived: "$history.amount",
//                     paymentDate: "$history.paymentDate",
//                 }
//             }
//         ]);

//         if (!result || result.length === 0) {
//             return {
//                 totalReceived: 0,
//                 totalRecord: 0,
//                 message: "No payments received today.",
//                 success: true,
//                 status: 200,
//             };
//         }

//         let totalReceived = 0;

//         // Calculate the total amount received today
//         for (const element of result) {
//             if (element && element.amountReceived) {
//                 totalReceived += parseInt(element.amountReceived);
//             }
//         }

//         return {
//             totalReceived,
//             totalRecord: result.length,
//             message: "Today's payment data retrieved successfully.",
//             success: true,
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

async function getTodaysReceivedAmount(date, startDate, endDate) {
    try {
        // Set default values for startOfDay and endOfDay based on today's date
        const today = new Date();
        let startOfDay = new Date(today.setUTCHours(0, 0, 0, 0));
        let endOfDay = new Date(today.setUTCHours(23, 59, 59, 999));

        // If a single date is provided, use it for filtering
        if (date) {
            const inputDate = new Date(date);
            startOfDay = new Date(inputDate.setUTCHours(0, 0, 0, 0));
            endOfDay = new Date(inputDate.setUTCHours(23, 59, 59, 999));
        }

        // If startDate and endDate are provided, use them for filtering
        if (startDate && endDate) {
            startOfDay = new Date(new Date(startDate).setUTCHours(0, 0, 0, 0));
            endOfDay = new Date(new Date(endDate).setUTCHours(23, 59, 59, 999));
        }

        // Aggregate from finalbillingModel to get filtered payments
        const result = await finalbillingModel.aggregate([
            {
                $match: {
                    "history.paymentDate": {
                        $gte: startOfDay,
                        $lt: endOfDay
                    }
                }
            },
            {
                $unwind: "$history"
            },
            {
                $match: {
                    "history.paymentDate": {
                        $gte: startOfDay,
                        $lt: endOfDay
                    }
                }
            },
            {
                $lookup: {
                    from: "consultantbillings", // Adjust the collection name if necessary
                    localField: "billIds",
                    foreignField: "_id",
                    as: "billingDetails"
                }
            },
            {
                $unwind: {
                    path: "$billingDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    billNumber: "$billingDetails.billNumber",
                    totalAmount: "$billingDetails.totalAmount",
                    serviceName: "$billingDetails.serviceName",
                    amountReceived: "$history.amount",
                    paymentDate: "$history.paymentDate",
                }
            }
        ]);

        if (!result || result.length === 0) {
            return {
                totalReceived: 0,
                totalRecord: 0,
                message: "No payments received for the selected date(s).",
                success: true,
                status: 200,
            };
        }

        let totalReceived = 0;

        // Calculate the total amount received for the selected date range
        for (const element of result) {
            if (element && element.amountReceived) {
                totalReceived += parseInt(element.amountReceived, 10);
            }
        }

        return {
            totalReceived,
            totalRecord: result.length,
            message: "Payment data retrieved successfully.",
            success: true,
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


module.exports = { dashboardCounts, getTodaysReceivedAmount };