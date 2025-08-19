const { default: mongoose } = require('mongoose');
const AuthModel = require('../../models/auth/authModel');
const consultantBillingModel = require('../../models/Billing/consultant');
const finalbillingModel = require('../../models/Billing/finalBilling');
const voucherModel = require('../../models/Billing/voucher');
const patientModel = require('../../models/Receptionist/PatientDetailModel');
const nodemailer = require('nodemailer');
const appointmentModel = require('../../models/Receptionist/AppointmentModel');
const ServiceModel = require('../../models/master/master.service.model');
const { Types } = require("mongoose");
const { response } = require('express');
const ObjectId = Types.ObjectId;

async function generateUniqueBillNumber(type) {
    let billNumber;
    let isUnique = false;
    let prefix = '';

    switch (type) {
        case "CONSULTANT":
            prefix = 'CN';
            break;
        case "FILECHARGE":
            prefix = 'FC';
            break;
        case "SERVICE":
            prefix = 'SV';
            break;
        case "PACKAGE":
            prefix = 'PK';
            break;
        default:
            prefix = '';
    }

    while (!isUnique) {
        billNumber = `${prefix}BILL${Math.floor(1000 + Math.random() * 9000).toString()}`;

        const existingBilling = await consultantBillingModel.findOne({ billNumber });
        if (!existingBilling) {
            isUnique = true;
        }
    }

    return billNumber;
}

// ========== Add Consultant Billing ==========
async function addConsultantBilling(
    patientId,
    doctorName,
    totalAmount,
    type,
    serviceData,
    packageName,
    packageServices,
    totalSeating,
    totalBookedSeating,
    totalPendingSeating,
    packageDiscount,
    packageDiscountRs,
    serviceRate,
    serviceDiscountAmount,
    token,
    filechargeDiscount,
    filechargeDiscountRs,
    consultationDiscount,
    consultationDiscountRs,
    date,
    remark,
    discountAmount,
    cDiscount,
    charges
) {
    try {
        const billNumber = await generateUniqueBillNumber(type);

        const authData = await AuthModel.findOne({ token });
        if (!authData) {
            return { success: false, status: 404, message: 'Invalid Token' };
        }

        let billingData = {
            patientId,
            billNumber,
            doctorName: doctorName || '',
            totalAmount,
            type,
            packageName: packageName || '',
            packageDiscount: packageDiscount || '0',
            packageDiscountRs: packageDiscountRs || '0',
            filechargeDiscount: filechargeDiscount || '0',
            filechargeDiscountRs: filechargeDiscountRs || '0',
            consultationDiscount: consultationDiscount || '0',
            consultationDiscountRs: consultationDiscountRs || '0',
            packageServices: packageServices || [],
            serviceRate: serviceRate || '0',
            totalSeating: totalSeating || '0',
            totalBookedSeating: totalBookedSeating || '0',
            totalPendingSeating: totalPendingSeating || '0',
            serviceDiscountAmount: serviceDiscountAmount || '0',
            billGenerateBy: authData._id,
            date,
            remark: remark || '',
            discountAmount: discountAmount || '0',
            cDiscount: cDiscount || '0',
            charges
        };

        if (type === 'SERVICE' && Array.isArray(serviceData)) {
            if (serviceData.length === 0) {
                return {
                    success: false,
                    status: 400,
                    message: 'serviceData must be a non-empty array for SERVICE type',
                };
            }

            for (const service of serviceData) {
                if (!service.serviceName || !service.serviceRate || !service.serviceQty || !service.grossAmount || !service.serviceTotal) {
                    return {
                        success: false,
                        status: 400,
                        message: `Missing required fields in serviceData: ${JSON.stringify(service)}`,
                    };
                }

                let existingService = await ServiceModel.findOne({ serviceName: service.serviceName });

                // ========== Auto-create service if not found ==========
                if (!existingService) {
                    const newService = new ServiceModel({
                        serviceName: service.serviceName,
                        serviceType: service.serviceType || '',
                        serviceAmount: parseFloat(service.serviceRate),
                        serviceGst: parseFloat(service.serviceGst || 0),
                    });

                    await newService.save();
                    existingService = newService;
                    console.log(`New service '${service.serviceName}' created.`);
                }

                // Validate amount
                if (parseFloat(service.serviceRate) !== parseFloat(existingService.serviceAmount)) {
                    return {
                        success: false,
                        status: 400,
                        message: `Service amount for '${service.serviceName}' does not match catalog amount`,
                    };
                }

                // Validate GST
                if (service.serviceGst && parseFloat(service.serviceGst) !== parseFloat(existingService.serviceGst || 0)) {
                    return {
                        success: false,
                        status: 400,
                        message: `Service GST for '${service.serviceName}' does not match catalog GST`,
                    };
                }
            }

            billingData = {
                ...billingData,
                serviceData,
                totalAmount: totalAmount,
            };
        }

        const newBilling = new consultantBillingModel(billingData);
        await newBilling.save();

        return {
            success: true,
            message: 'Consultant billing registered successfully',
            billing: newBilling,
            status: 201,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: 'Internal Server Error',
            success: false,
            status: 500,
        };
    }
}


// ========== Add Consultant Billing ==========
// async function addConsultantBilling(patientId, doctorName, totalAmount, type, serviceData, packageName, packageServices, totalSeating, totalBookedSeating, totalPendingSeating, packageDiscount) {
//     try {
//         const billNumber = await generateUniqueBillNumber(type);

//         const newBilling = new consultantBillingModel({
//             patientId,
//             billNumber,
//             doctorName,
//             totalAmount,
//             type,
//             ...serviceData, // Spread operator to include service data if type is SERVICE
//             packageName,
//             packageDiscount,
//             packageServices,
//             totalSeating,
//             totalBookedSeating,
//             totalPendingSeating
//         });

//         await newBilling.save();

//         return {
//             success: true,
//             message: "Consultant billing registered successfully",
//             billing: newBilling,
//             status: 201,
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

// ========== Get All Consultant Billings ==========
// async function getAllConsultantBillings(patientId, page, limit) {
//     try {

//         const billings = await consultantBillingModel.find({ patientId, isenabled: 0 });

//         if (billings.length === 0) {
//             return {
//                 success: false,
//                 message: "NO DATA FOUND!",
//                 status: 404,
//             };
//         }
//         console.log("billings",billings);

//         return {
//             success: true,
//             message: "DATA RETRIEVED SUCCESSFULLY",
//             Billings: billings,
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
async function getAllConsultantBillings(patientId, page, limit) {
    try {
        const billings = await consultantBillingModel.find({ patientId, isenabled: 0 });

        if (billings.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        // Convert decimal values to integers
        const formattedBillings = billings.map(billing => {
            return {
                ...billing._doc,  // Spread the original billing data
                serviceRate: parseInt(billing.serviceRate),  // Convert to integer
                serviceQty: parseInt(billing.serviceQty),  // Convert to integer
                serviceDiscount: parseInt(billing.serviceDiscount),  // Convert to integer
                serviceTotal: parseInt(billing.serviceTotal),  // Convert to integer
                serviceDiscountAmount: parseInt(billing.serviceDiscountAmount),  // Convert to integer
            };
        });

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Billings: formattedBillings,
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



// ========== Get All Consultant Billings Isenabled ==========

// async function getAllSubmitedConsultantBillings(patientId, page, limit, filterDate) {
//     try {

//         // Pagination settings
//         page = Math.max(parseInt(page, 10), 1);
//         limit = Math.max(parseInt(limit, 10), 1);
//         const skip = (page - 1) * limit;

//         const filter = {
//             patientId,
//             isenabled: 1
//         };

//         // Add filter by date if filterDate is provided
//         if (filterDate) {
//             const date = new Date(filterDate); // Convert string to Date object
//             const startOfDate = new Date(date.setUTCHours(0, 0, 0, 0));  // Start of the specified date
//             const endOfDate = new Date(date.setUTCHours(23, 59, 59, 999)); // End of the specified date

//             // Update the filter to match the date range
//             filter.date = {
//                 $gte: startOfDate,
//                 $lt: endOfDate
//             };
//         }

//         // Count the total number of submitted consultant billings
//         const total = await consultantBillingModel.countDocuments(filter);

//         // Find consultant billings based on filter
//         const billings = await consultantBillingModel.find(filter)
//             .skip(skip)
//             .limit(limit);

//         if (billings.length === 0) {
//             return {
//                 success: false,
//                 message: "NO DATA FOUND!",
//                 status: 404,
//             };
//         }

//         // Retrieve associated final billing data
//         const finalBillingData = await finalbillingModel.find({
//             billIds: { $in: billings.map(billing => billing._id) },
//             patientId: patientId
//         });

//         // Enrich the billing data
//         const enrichedBillings = billings.map(billing => {
//             const relatedFinalBilling = finalBillingData.find(finalBilling =>
//                 finalBilling.billIds.includes(billing._id)
//             );

//             return {
//                 ...billing._doc,
//                 finalBilling: relatedFinalBilling || null
//             };
//         });

//         // Return enriched billings with pagination information
//         return {
//             success: true,
//             message: "DATA RETRIEVED SUCCESSFULLY",
//             Billings: enrichedBillings,
//             status: 200,
//             totalCount: total,
//             totalPages: Math.ceil(total / limit),
//             currentPage: page,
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

async function getAllSubmitedConsultantBillings(patientId, page, limit, filterDate) {
    try {
        // Pagination settings
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const filter = {
            patientId,
            isenabled: 1
        };

        // Add filter by date if filterDate is provided
        if (filterDate) {
            const date = new Date(filterDate); // Convert string to Date object
            const startOfDate = new Date(date.setUTCHours(0, 0, 0, 0));  // Start of the specified date
            const endOfDate = new Date(date.setUTCHours(23, 59, 59, 999)); // End of the specified date

            // Update the filter to match the date range
            filter.date = {
                $gte: startOfDate,
                $lt: endOfDate
            };
        }

        // Count the total number of submitted consultant billings
        const total = await consultantBillingModel.countDocuments(filter);

        // Find consultant billings based on filter
        const billings = await consultantBillingModel.find(filter)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        if (billings.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        // Get all billGenerateBy IDs from the billings
        const billGenerateByIds = billings.map(billing => billing.billGenerateBy);

        // Find auth details for all billGenerateBy IDs
        const authDetails = await AuthModel.find({
            _id: { $in: billGenerateByIds }
        }, 'name'); // Only fetch 'name' from authModel

        // Retrieve associated final billing data
        const finalBillingData = await finalbillingModel.find({
            billIds: { $in: billings.map(billing => billing._id) },
            patientId: patientId
        });

        // Enrich the billing data
        const enrichedBillings = billings.map(billing => {
            const relatedFinalBilling = finalBillingData.find(finalBilling =>
                finalBilling.billIds.includes(billing._id)
            );

            // Find the auth name for the corresponding billGenerateBy ID
            const relatedAuth = authDetails.find(auth => auth._id.equals(billing.billGenerateBy));

            // Format payment history dates
            if (relatedFinalBilling && relatedFinalBilling.history) {
                relatedFinalBilling.history = relatedFinalBilling.history.map(historyItem => {
                    return {
                        ...historyItem._doc,
                        paymentDate: new Date(historyItem.paymentDate).toLocaleString('en-US', {
                            timeZone: 'Asia/Kolkata', // Set this to your desired timezone
                            hour12: true               // For 12-hour format, remove for 24-hour
                        })
                    };
                });
            }

            return {
                ...billing._doc,
                finalBilling: relatedFinalBilling || null,
                authName: relatedAuth ? relatedAuth.name : 'Unknown' // Include authName if found
            };
        });

        // Return enriched billings with pagination information
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Billings: enrichedBillings,
            status: 200,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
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






// ========== Get All Consultant Billings Isenabled By Type ==========
async function getAllConsultantBillingsByType(patientId, type) {
    try {
        let query = { patientId, isenabled: 1 };

        if (type !== 'ALL') {
            query.type = type;
        }

        const billings = await consultantBillingModel.find(query).sort({ createdAt: -1 });

        if (billings.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        const finalBillingData = await finalbillingModel.find({
            billIds: { $in: billings.map(billing => billing._id) },
            patientId: patientId
        });

        // Initialize total amount, pending amount, and paid amount counters
        let totalAmountSum = 0;
        let totalPendingAmountSum = 0;
        let totalPaidAmountSum = 0;

        const sanitizeToNumber = (value) => {
            if (typeof value === 'string') {
                value = value.replace(/[^\d.-]/g, '');
            }
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        // Fetch the auth names based on `billGenerateBy` field, but only if it exists
        const authIds = billings.map(billing => billing.billGenerateBy).filter(Boolean); // Filter out null/undefined
        const authData = await AuthModel.find({ _id: { $in: authIds } });

        // Enrich the billing data with corresponding final billing and auth information
        const enrichedBillings = billings.map(billing => {
            const relatedFinalBilling = finalBillingData.find(finalBilling =>
                finalBilling.billIds.includes(billing._id)
            );

            const totalAmount = sanitizeToNumber(relatedFinalBilling?.totalAmount);
            const paidAmount = sanitizeToNumber(relatedFinalBilling?.paidAmount);

            totalAmountSum += totalAmount;
            const pendingAmount = totalAmount - paidAmount;
            totalPendingAmountSum += pendingAmount;
            totalPaidAmountSum += paidAmount;

            // Ensure billGenerateBy exists before finding the auth name
            let authName = 'Unknown'; // Default value if no auth record found
            if (billing.billGenerateBy) {
                const authInfo = authData.find(auth => auth._id.toString() === billing.billGenerateBy.toString());
                authName = authInfo ? authInfo.name : 'Unknown'; // Set authName only if authInfo is found
            }

            return {
                ...billing._doc,
                finalBilling: relatedFinalBilling || null,
                totalAmount,
                paidAmount,
                pendingAmount,
                billGenerateBy: authName // Only send the auth name
            };
        });

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Billings: enrichedBillings,
            status: 200,
            totalAmountSum: totalAmountSum.toFixed(0),
            totalPaidAmountSum: totalPaidAmountSum.toFixed(0),
            totalPendingAmountSum: totalPendingAmountSum.toFixed(0)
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




// ========== Get Consultant Billing By Id ==========
async function getConsultantBillingById(billingId) {
    try {
        const existingBilling = await consultantBillingModel.findById(billingId);

        if (!existingBilling) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Billing: existingBilling,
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

// ========== Update Consultant Billing ==========
async function updateConsultantBilling(
    billingId,
    type,
    date,
    time,
    serviceData,
    packageName,
    packageServices,
    totalSeating,
    packageDiscount,
    packageDiscountRs,
    totalAmount,
    grossAmount,
    sgst,
    cgst,
    discountAmount,
    charges,
    remark,
    doctorName,
    consultationDiscount,
    consultationDiscountRs,
    token
) {
    try {
        // Validate token
        const authData = await AuthModel.findOne({ token });
        if (!authData) {
            return {
                success: false,
                message: 'Invalid Token',
                status: 401,
            };
        }

        // Check if billing exists
        const existingBilling = await consultantBillingModel.findById(billingId);
        if (!existingBilling) {
            return {
                success: false,
                message: 'Bill not registered!',
                status: 404,
            };
        }

        // Prepare the update object
        const updateFields = {
            type,
            date: new Date(date),
            time,
            totalAmount: parseFloat(totalAmount).toFixed(2),
            billGenerateBy: authData._id,
        };

        if (type === 'SERVICE') {
            updateFields.serviceData = serviceData.map((service) => ({
                serviceType: service.serviceType,
                serviceName: service.serviceName,
                serviceRate: parseFloat(service.serviceRate).toFixed(2),
                serviceQty: parseInt(service.serviceQty),
                serviceDiscount: service.serviceDiscount || '0',
                serviceDiscountRs: service.serviceDiscountRs || '0',
                serviceGst: service.serviceGst || '0',
                serviceTotal: parseFloat(service.serviceTotal).toFixed(2),
                serviceRemark: service.serviceRemark || '',
            }));
            updateFields.grossAmount = parseFloat(grossAmount || 0).toFixed(2);
            updateFields.sgst = parseFloat(sgst || 0).toFixed(2);
            updateFields.cgst = parseFloat(cgst || 0).toFixed(2);
            updateFields.discountAmount = parseFloat(discountAmount || 0).toFixed(2);
            updateFields.charges = parseFloat(charges || 0).toFixed(2);
            updateFields.consultationDiscount = consultationDiscount,
                updateFields.consultationDiscountRs = consultationDiscountRs,
                updateFields.remark = remark || '';
        } else if (type === 'PACKAGE') {
            updateFields.packageName = packageName;
            updateFields.packageServices = packageServices;
            updateFields.totalSeating = totalSeating || 0;
            updateFields.packageDiscount = packageDiscount || '0';
            updateFields.packageDiscountRs = packageDiscountRs || '0';
            updateFields.serviceRate = parseFloat(serviceRate || 0).toFixed(2);
            updateFields.serviceDiscountAmount = parseFloat(serviceDiscountAmount || 0).toFixed(2);
        } else if (type === 'FILECHARGE' || type === 'CONSULTANT') {
            updateFields.doctorName = doctorName;
        }

        // Update the billing document
        const updatedBilling = await consultantBillingModel.findByIdAndUpdate(
            billingId,
            { $set: updateFields },
            { new: true }
        );

        return {
            success: true,
            message: 'Bill updated successfully',
            Billing: updatedBilling,
            status: 200,
        };
    } catch (error) {
        console.error('Service Error:', error);
        return {
            message: 'Internal Server Error',
            success: false,
            status: 500,
        };
    }
}

// ========== Delete Consultant Billing ==========
async function deleteConsultantBilling(billingId) {
    try {
        const existingBilling = await consultantBillingModel.findById(billingId);

        if (!existingBilling) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        await consultantBillingModel.findByIdAndDelete(billingId);

        return {
            success: true,
            message: "BILL DELETED SUCCESSFULLY",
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

// ========== Search Consultant Billing ==========
async function searchConsultantBilling(searchQuery) {
    try {
        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { billNumber: { $regex: searchQuery, $options: 'i' } },
                    { doctorName: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const billings = await consultantBillingModel.find(searchFilter);

        if (billings.length === 0) {
            return {
                success: false,
                message: "No billings found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "BILLINGS RETRIEVED SUCCESSFULLY",
            Billings: billings,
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

// ======== voucer genrate =======
// async function updateSeating(patientId, billId, serviceId, voucerRemark) {
//     try {
//         // Find the consultant billing entry using patientId and billId
//         const billing = await consultantBillingModel.findOne({ patientId, _id: billId });

//         if (!billing) {
//             return {
//                 success: false,
//                 message: "Billing record not found for the patient",
//                 status: 404,
//             };
//         }

//         // Validate if it's a package
//         if (billing.type !== "PACKAGE") {
//             return {
//                 success: false,
//                 message: "This operation is only allowed for packages",
//                 status: 400,
//             };
//         }

//         let totalBookedSeating = parseInt(billing.totalBookedSeating || 0);
//         const totalSeating = parseInt(billing.totalSeating || 0);

//         let serviceUpdated = false;

//         // Find the specific service by its _id in the packageServices array
//         billing.packageServices.forEach(service => {
//             if (service._id.toString() === serviceId) {
//                 const serviceSeating = parseInt(service.seating || 0);
//                 const bookedSeating = parseInt(service.bookedSeating || 0);

//                 // Check if the service has already reached its seating limit
//                 if (bookedSeating + 1 > serviceSeating) {
//                     throw new Error(`The seating limit for this service has been reached. Maximum seating is ${serviceSeating}.`);
//                 }

//                 // Automatically decrement seating by 1
//                 service.bookedSeating = (bookedSeating + 1).toString();
//                 totalBookedSeating += 1;
//                 serviceUpdated = true;
//             }
//         });

//         if (!serviceUpdated) {
//             return {
//                 success: false,
//                 message: `Service with ID ${serviceId} not found in the package`,
//                 status: 404,
//             };
//         }

//         // Calculate total pending seating
//         const totalPendingSeating = totalSeating - totalBookedSeating;

//         // Update the billing record
//         billing.totalBookedSeating = totalBookedSeating.toString();
//         billing.totalPendingSeating = totalPendingSeating.toString();

//         await billing.save();

//         const genrateVoucher = new voucherModel({
//             patientId,
//             billId,
//             serviceId,
//             voucerRemark
//         });

//         await genrateVoucher.save();

//         return {
//             success: true,
//             message: "Seating information updated successfully",
//             status: 200,
//             billing
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: error.message || "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function updateSeating(patientId, billData, voucerRemark) {
    try {
        let updatedBillings = [];
        let voucherEntries = [];

        for (const { billId, serviceId } of billData) {
            const billing = await consultantBillingModel.findOne({
                patientId,
                _id: billId,
            });

            if (!billing) {
                return {
                    success: false,
                    message: `Billing record not found for billId: ${billId}`,
                    status: 404,
                };
            }

            if (billing.type !== "PACKAGE") {
                return {
                    success: false,
                    message: `This operation is only allowed for packages (billId: ${billId})`,
                    status: 400,
                };
            }

            let totalBookedSeating = parseInt(billing.totalBookedSeating || 0);
            const totalSeating = parseInt(billing.totalSeating || 0);

            const serviceIds = Array.isArray(serviceId) ? serviceId : [serviceId];

            let voucherServices = [];

            for (const sId of serviceIds) {
                const service = billing.packageServices.find(
                    (s) => s.serviceId.toString() === sId
                );

                if (!service) {
                    return {
                        success: false,
                        message: `Service ID ${sId} not found in bill ${billId}`,
                        status: 404,
                    };
                }

                const serviceSeating = parseInt(service.seating || 0);
                const bookedSeating = parseInt(service.bookedSeating || 0);

                if (bookedSeating + 1 > serviceSeating) {
                    return {
                        success: false,
                        message: `Seating limit reached for service name: ${service.servicesName}`,
                        status: 400,
                    };
                }

                // Increment seating
                service.bookedSeating = (bookedSeating + 1).toString();
                totalBookedSeating += 1;

                voucherServices.push({ serviceId: sId }); // Store services for this bill
            }

            const totalPendingSeating = totalSeating - totalBookedSeating;

            billing.totalBookedSeating = totalBookedSeating.toString();
            billing.totalPendingSeating = totalPendingSeating.toString();

            await billing.save();
            updatedBillings.push(billing);

            // Collect voucher entry data
            voucherEntries.push({
                billId,
                services: voucherServices,
            });
        }

        // Store voucher data only once with multiple bill-service pairs
        const voucher = new voucherModel({
            patientId,
            vouchers: voucherEntries,
            voucerRemark,
        });

        await voucher.save(); // ✅ Ensure voucher is saved

        return {
            success: true,
            message:
                "Seating information updated and vouchers generated successfully",
            status: 200,
            updatedBillings,
            voucher,
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function getVoucherData(patientId, billId, serviceId) {
//     try {

//         const getPackageData = await consultantBillingModel.find({
//             patientId,
//             type: "PACKAGE"
//         })
//         console.log("getPackageData", getPackageData);

//         if (!getPackageData) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Package Data Not Found!",
//             }
//         }

//         let result
//         if (patientId != "undefined" && billId != "undefined" && serviceId != "undefined") {
//             result = await voucherModel.find({
//                 patientId,
//                 billId,
//                 serviceId
//             })

//         } else if (patientId != "undefined" && billId != "undefined") {
//             result = await voucherModel.find({
//                 patientId,
//                 billId
//             })

//         } else {
//             result = await voucherModel.find({
//                 patientId,
//             })
//         }

//         if (!result) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Voucher Data Not Found!",
//             }
//         }

//         const patientData = await patientModel.findOne({
//             _id: patientId
//         });

//         if (!patientData) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Patient Data Not Found!",
//             };
//         }
//         const patientDetails = {
//             firstName: patientData.firstName,
//             middleName: patientData.middleName,
//             lastName: patientData.lastName,
//             gender: patientData.gender,
//             doctorName: patientData.doctorName,
//             state: patientData.state || null,
//             phoneNumber: patientData.phoneNumber,
//             address: patientData.address,
//             branch: patientData.branch,
//             reference: patientData.reference,
//         }


//         const enrichedRemarks = result.map((remark) => {
//             let packageInfo

//             if (billId != "undefined") {
//                 packageInfo = getPackageData.find(
//                     pkg => (pkg._id.toString() === billId.toString())
//                 );
//             } else {
//                 packageInfo = getPackageData.find(
//                     pkg => (pkg._id.toString() === remark.billId.toString())
//                 );
//             }


//             const getServiceName = (packageServices) => {
//                 let packageService

//                 if (serviceId != "undefined") {
//                     packageService = packageServices.find(
//                         service => (service._id.toString() === serviceId.toString())
//                     );
//                 } else {
//                     packageService = packageServices.find(
//                         service => (service._id.toString() === remark.serviceId.toString())
//                     );
//                 }

//                 console.log("packageService", packageService)
//                 return packageService.servicesName
//             }

//             return {
//                 ...remark._doc,
//                 packageName: packageInfo ? packageInfo.packageName : null,
//                 serviceName: getServiceName(packageInfo.packageServices),
//                 voucerRemark: remark.voucerRemark || "No remark",
//                 totalSeating: packageInfo ? packageInfo.totalSeating : null,
//                 totalBookedSeating: packageInfo ? packageInfo.totalBookedSeating : null,
//                 totalPendingSeating: packageInfo ? packageInfo.totalPendingSeating : null,
//                 billNumber: packageInfo ? packageInfo.billNumber : null,
//                 patientDetails
//             };
//         });

//         return {
//             success: true,
//             code: 200,
//             message: "Get Voucher Data Successfully!",
//             data: enrichedRemarks
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: error.message || "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

// async function getVoucherData(patientId, billId, serviceId) {
//     try {
//       // Fetch package data
//       const getPackageData = await consultantBillingModel.find({
//         patientId,
//         type: "PACKAGE",
//       });

//       if (!getPackageData || getPackageData.length === 0) {
//         return {
//           success: false,
//           code: 400,
//           message: "Package Data Not Found!",
//         };
//       }

//       // Query for vouchers
//       const query = { patientId: new ObjectId(patientId) };

//       if (billId && billId !== "undefined") {
//         query["vouchers.billId"] = new ObjectId(billId);
//       }

//       if (serviceId && serviceId !== "undefined") {
//         query["vouchers.services.serviceId"] = new ObjectId(serviceId);
//       }

//       // Proper population
//       // First populate the billId
//       let vouchers = await voucherModel
//         .find(query)
//         .populate("vouchers.billId")
//         .lean();

//       // Manually populate the nested serviceId
//       for (const voucher of vouchers) {
//         for (const v of vouchers) {

//           await voucherModel.populate(v, {
//             path: "services.serviceId",
//             model: "Service",
//           });
//         }
//       }

//       if (!vouchers || vouchers.length === 0) {
//         console.log("Query:", query);
//         return {
//           success: false,
//           code: 400,
//           message: "Voucher Data Not Found!",
//         };
//       }

//       const patientData = await patientModel.findOne({ _id: patientId });

//       if (!patientData) {
//         return {
//           success: false,
//           code: 400,
//           message: "Patient Data Not Found!",
//         };
//       }

//       const patientDetails = {
//         firstName: patientData.firstName,
//         middleName: patientData.middleName || "",
//         lastName: patientData.lastName,
//         gender: patientData.gender,
//         doctorName: patientData.doctorName,
//         state: patientData.state || null,
//         phoneNumber: patientData.phoneNumber,
//         address: patientData.address,
//         branch: patientData.branch,
//         reference: patientData.reference,
//       };

//       // Map and enrich the voucher data
//       const enrichedVouchers = vouchers.flatMap((voucher) =>
//         voucher.vouchers.flatMap((v) => {
//           return v.services.map((service) => {
//             // Get the correct package info
//             console.log("v.billId?._id?.toString()",v.billId?._id?.toString());
//             const packageInfo = getPackageData.find(
//               (pkg) => pkg._id.toString() === v.billId?._id?.toString()

//             );

//             // Find the service name from both `Service` and `consultantBilling.packageServices`
//             const serviceInfo = service?.serviceId
//               ? service.serviceId // If populated correctly
//               : packageInfo?.packageServices?.find(
//                   (pkgService) =>
//                     pkgService._id.toString() === service.serviceId?.toString()
//                 );
//             const srvsData = await 
//             return {
//               voucherId: voucher._id,
//               billId: v.billId?._id || null,
//               serviceId: serviceInfo?._id || "N/A",
//               serviceName: serviceInfo?.serviceName || "N/A",
//               packageName: packageInfo?.packageName || "N/A",
//               totalSeating: packageInfo?.totalSeating || "0",
//               totalBookedSeating: packageInfo?.totalBookedSeating || "0",
//               totalPendingSeating: packageInfo?.totalPendingSeating || "0",
//               billNumber: packageInfo?.billNumber || "N/A",
//               voucherRemark: voucher.voucerRemark || "No remark",
//               patientDetails,
//             };
//           });
//         })
//       );

//       return {
//         success: true,
//         code: 200,
//         message: "Get Voucher Data Successfully!",
//         data: enrichedVouchers,
//       };
//     } catch (error) {
//       console.error("Error:", error);
//       return {
//         message: error.message || "Internal Server Error",
//         success: false,
//         status: 500,
//       };
//     }
// }

async function getVoucherData(patientId, billId, serviceId) {
    try {
        // Fetch package data
        const getPackageData = await consultantBillingModel.find({
            patientId,
            type: "PACKAGE",
        });

        if (!getPackageData || getPackageData.length === 0) {
            return {
                success: false,
                code: 400,
                message: "Package Data Not Found!",
            };
        }

        // Query for vouchers
        const query = { patientId: new ObjectId(patientId) };

        if (billId && billId !== "undefined") {
            query["vouchers.billId"] = new ObjectId(billId);
        }

        if (serviceId && serviceId !== "undefined") {
            query["vouchers.services.serviceId"] = new ObjectId(serviceId);
        }

        // Populate the required fields
        let vouchers = await voucherModel
            .find(query)
            .populate("vouchers.billId") // Populate billId
            .populate("vouchers.services.serviceId") // Populate serviceId
            .lean();

        if (!vouchers || vouchers.length === 0) {
            return {
                success: false,
                code: 400,
                message: "Voucher Data Not Found!",
            };
        }

        const patientData = await patientModel.findOne({ _id: patientId });

        if (!patientData) {
            return {
                success: false,
                code: 400,
                message: "Patient Data Not Found!",
            };
        }

        const patientDetails = {
            firstName: patientData.firstName,
            middleName: patientData.middleName || "",
            lastName: patientData.lastName,
            gender: patientData.gender,
            doctorName: patientData.doctorName,
            state: patientData.state || null,
            phoneNumber: patientData.phoneNumber,
            address: patientData.address,
            branch: patientData.branch,
            reference: patientData.reference,
        };

        // Grouped voucher data
        const groupedVouchers = vouchers.reduce((acc, voucher) => {
            if (!acc[voucher._id]) {
                acc[voucher._id] = {
                    voucherId: voucher._id,
                    voucherRemark: voucher.voucerRemark || "No remark",
                    services: [],
                };
            }

            voucher.vouchers.forEach((v) => {
                v.services.forEach((service) => {
                    const packageInfo = getPackageData.find(
                        (pkg) => pkg._id.toString() === v.billId?._id?.toString()
                    );

                    // Fetch service name from either Service model or packageServices
                    const serviceInfo = service?.serviceId?.serviceName
                        ? service.serviceId // If populated correctly
                        : packageInfo?.packageServices?.find(
                            (pkgService) =>
                                pkgService.serviceId?.toString() === service.serviceId?.toString()
                        );

                    acc[voucher._id].services.push({
                        billId: v.billId?._id || null,
                        serviceId: serviceInfo?._id || "N/A",
                        serviceName: serviceInfo?.serviceName || "N/A",
                        packageName: packageInfo?.packageName || "N/A",
                        totalSeating: packageInfo?.totalSeating || "0",
                        totalBookedSeating: packageInfo?.totalBookedSeating || "0",
                        totalPendingSeating: packageInfo?.totalPendingSeating || "0",
                        billNumber: packageInfo?.billNumber || "N/A",
                    });
                });
            });

            return acc;
        }, {});

        return {
            success: true,
            code: 200,
            message: "Get Voucher Data Successfully!",
            data: Object.values(groupedVouchers),
            patientDetails
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function printVoucherData(patientId, serviceId, token) {
//     try {
//         const authData = await AuthModel.findOne({ token });
//         if (!authData) {
//             return {
//                 message: "Invalid Token",
//                 success: false,
//                 status: 401,
//             }
//         }

//         const counsaltantBillInfo = await consultantBillingModel.find({ patientId });

//         if (!counsaltantBillInfo || counsaltantBillInfo.length === 0) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Consultant Billings Data Not Found!",
//             };
//         }

//         let historyData;
//         for (const billing of counsaltantBillInfo) {
//             if (billing.packageServices && billing.packageServices.length > 0) {
//                 // Find the specific package service based on serviceId
//                 historyData = billing.packageServices.find(entry => entry._id.toString() === serviceId);
//                 if (historyData) break; // Break if the service is found
//             }
//         }

//         // Check if the package service with the given serviceId exists
//         if (!historyData) {
//             return {
//                 success: false,
//                 message: "No package services found with the provided ID.",
//                 status: 404,
//             };
//         }

//         // Calculate seating information
//         const totalSeating = historyData.seating;
//         const bookedSeating = historyData.bookedSeating;
//         const remainingSeating = totalSeating - bookedSeating;
//         const servicename = historyData.servicesName;

//         // Construct voucher data to return
//         const voucherData = {
//             totalSeating,
//             bookedSeating,
//             remainingSeating,
//             servicename
//         };

//         return {
//             success: true,
//             code: 200,
//             message: "Voucher Data retrieved successfully!",
//             data: voucherData,
//             authname: authData.name
//         };
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: error.message || "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }
async function printVoucherData(patientId, voucherId, token) {
    try {
        // Authenticate user
        const authData = await AuthModel.findOne({ token });
        if (!authData) {
            return {
                message: "Invalid Token",
                success: false,
                status: 401,
            };
        }

        // Fetch vouchers based on patientId and voucherId
        const query = { patientId: new ObjectId(patientId) };

        if (voucherId && voucherId !== "undefined") {
            query["_id"] = new ObjectId(voucherId);
        }

        let vouchers = await voucherModel
            .find(query)
            .populate("vouchers.billId") // Populate billId
            .populate("vouchers.services.serviceId") // Populate serviceId
            .lean();

        if (!vouchers || vouchers.length === 0) {
            return {
                success: false,
                code: 400,
                message: "Voucher Data Not Found!",
            };
        }

        // Fetch patient details
        const patientData = await patientModel.findOne({ _id: patientId });

        if (!patientData) {
            return {
                success: false,
                code: 400,
                message: "Patient Data Not Found!",
            };
        }

        const patientDetails = {
            firstName: patientData.firstName,
            middleName: patientData.middleName || "",
            lastName: patientData.lastName,
            gender: patientData.gender,
            doctorName: patientData.doctorName,
            state: patientData.state || null,
            phoneNumber: patientData.phoneNumber,
            address: patientData.address,
            branch: patientData.branch,
            reference: patientData.reference,
        };

        // Extract all `billId`s from vouchers
        const billIds = vouchers.flatMap(voucher => voucher.vouchers.map(v => v.billId?._id)).filter(id => id);

        // Fetch consultant billing details based on `billIds`
        const consultantBillingData = await consultantBillingModel.find({ _id: { $in: billIds } });

        if (!consultantBillingData || consultantBillingData.length === 0) {
            return {
                success: false,
                code: 400,
                message: "Consultant Billing Data Not Found!",
            };
        }

        // Group vouchers by voucherId
        const groupedVouchers = vouchers.map((voucher) => {
            const services = voucher.vouchers.flatMap((v) =>
                v.services.map((service) => {
                    const packageInfo = consultantBillingData.find(
                        (pkg) => pkg._id.toString() === v.billId?._id?.toString()
                    );

                    // Correctly find the service inside packageServices
                    const matchedServiceFromPackage = packageInfo?.packageServices?.find(
                        (pkgService) => pkgService?.serviceId?.toString() === service.serviceId?._id?.toString()
                    );

                    // Convert seating and bookedSeating to numbers
                    const totalSeating = matchedServiceFromPackage?.seating ? parseInt(matchedServiceFromPackage.seating) : 0;
                    const bookedSeating = matchedServiceFromPackage?.bookedSeating ? parseInt(matchedServiceFromPackage.bookedSeating) : 0;
                    const pendingSeating = totalSeating - bookedSeating;

                    return {
                        billId: v.billId?._id || null,
                        serviceId: service.serviceId?._id || "N/A",
                        serviceName: service.serviceId?.serviceName || "N/A",
                        packageName: packageInfo?.packageName || "N/A",
                        seating: totalSeating > 0 ? totalSeating : "0",
                        bookedSeating: bookedSeating > 0 ? bookedSeating : "0",
                        pendingSeating: pendingSeating >= 0 ? pendingSeating : "N/A",
                        billNumber: packageInfo?.billNumber || "N/A",
                    };
                })
            );

            return {
                voucherId: voucher._id,
                voucherRemark: voucher.voucerRemark || "No remark",
                services,
            };
        });

        return {
            success: true,
            code: 200,
            message: "Receipt Data Retrieved Successfully!",
            data: groupedVouchers,
            patientDetails,
            authName: authData.name,
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}



async function getConsultantBillings(billId, serviceId) {
    try {
        const result = await consultantBillingModel.find({
            billId,
            serviceId
        })
        if (!result) {
            return {
                success: false,
                code: 400,
                message: "Consultant Billings Data Not Found!",
            }
        }
        return {
            success: true,
            code: 200,
            message: "Get Consultant Billings Data Successfully!",
            data: result
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function finalBillSubmit(payload, token) {
    try {
        const { billIds, patientId, billDiscount, billDiscountPercentage, billRemark, quantityTotalAmount, totalGst, totalAmount, paidAmount, paymentMethod } = payload;

        // Find all consultant billing records for the given billIds
        const result = await consultantBillingModel.findOne({ _id: { $in: billIds } });

        // If no result is found, return an error message
        if (result.length === 0) {
            return {
                success: false,
                code: 400,
                message: "Consultant Billings Data Not Found!",
            };
        }
        console.log("result", result);
        // Update 'isenabled' to 1 for all the found billing records
        await consultantBillingModel.updateMany(
            { _id: { $in: billIds } },  // Filter by the given billIds
            { $set: { isenabled: 1 } }  // Set 'isenabled' to 1
        );

        // Create a new final billing document
        const newBilling = new finalbillingModel({
            billIds,
            patientId,
            billDiscount,
            billDiscountPercentage,
            billRemark,
            quantityTotalAmount,
            totalGst,
            totalAmount,
            paidAmount
        });

        // Save the new final billing record to the database
        await newBilling.save();

        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
            const day = String(date.getDate()).padStart(2, '0');

            return `${year}-${month}-${day}`;
        };

        const authData = await AuthModel.find({ token });
        if (!authData) {
            return {
                success: false,
                status: 404,
                message: "User Not Found!"
            }
        }

        // Usage
        // const paymentDate = formatDate(new Date()); // Formats current date
        // console.log("paymentDate",paymentDate);

        const historyEntry = await dueAmountHistory(newBilling._id, token, {
            amount: paidAmount,
            paymentDate: result.date || Date.now(), // Use the formatted date
            paymentMethod: paymentMethod,
        });


        if (!historyEntry.success) {
            return historyEntry; // Return the error if history entry fails
        }

        // Return a success message with the newly created data
        return {
            success: true,
            code: 200,
            message: "Consultant Billings Data Retrieved Successfully!",
            data: newBilling
        };
    } catch (error) {
        // Catch and return any errors that occur
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function sendOtp(billId) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
    const currentTime = new Date();

    // Update the final billing record with the OTP
    const finalBillData = await finalbillingModel.findOneAndUpdate({ billIds: billId }, {
        otp,
        otpCreatedAt: currentTime,
    });

    if (!finalBillData) {
        return {
            success: false,
            code: 404,
            message: "Final Billing Record Not Found!",
        };
    }

    // Set up nodemailer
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
        subject: 'Your OTP for Deletion Confirmation',
        text: `Your OTP is: ${otp}. It will expire in 10 minutes.`,
    };

    console.log("mailOptions", mailOptions);


    await transporter.sendMail(mailOptions);
}

async function deleteFinalBill(billId, enteredOtp) {
    try {
        // Validate billId
        if (!billId) {
            return {
                success: false,
                code: 400,
                message: "Bill ID is required!",
            };
        }

        // Check if the billing record exists
        const billingRecord = await finalbillingModel.findOne({ billIds: billId });
        if (!billingRecord) {
            return {
                success: false,
                code: 404,
                message: "Final Billing Record Not Found!",
            };
        }

        // Verify OTP (check if it matches and is not expired)
        const otpCreatedAt = new Date(billingRecord.otpCreatedAt);
        const isOtpValid = billingRecord.otp === enteredOtp && (Date.now() - otpCreatedAt.getTime() < 10 * 60 * 1000); // 10 minutes

        if (!isOtpValid) {
            return {
                success: false,
                code: 400,
                message: "Verification code is not valid or has expired!",
            };
        }

        // Delete the final billing record
        await finalbillingModel.findOneAndDelete({ billIds: billId });

        // Optionally, update the consultant billing records
        await consultantBillingModel.findByIdAndDelete(billId);

        // Clear the OTP field after successful deletion (optional)
        // await finalbillingModel.findByIdAndUpdate(billId, {
        //     otp: null,
        //     otpCreatedAt: null,
        // });

        // Return a success message
        return {
            success: true,
            code: 200,
            message: "Final Billing Record Deleted Successfully!",
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function dueAmountHistory(billId, { amount, paymentDate }) {
//     try {
//         const finalBillingData = await finalbillingModel.findById(billId);

//         if (!finalBillingData) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Final Billing Data Not Found!",
//             };
//         }

//         const totalPaidAmountBefore = finalBillingData.history.reduce((total, entry) => {
//             return total + parseFloat(entry.amount); // Sum up all previous amounts in the history
//         }, 0);

//         const newTotalPaidAmount = totalPaidAmountBefore + parseFloat(amount);

//         const remainAmount = finalBillingData.totalAmount - amount;

//         const newHistoryEntry = {
//             amount: amount.toString(),
//             paymentDate,
//             remainAmount: remainAmount.toString(), // Save remainAmount inside history
//         };

//         finalBillingData.history.push(newHistoryEntry);

//         finalBillingData.paidAmount = newTotalPaidAmount.toString();

//         finalBillingData.totalAmount = finalBillingData.totalAmount - amount;

//         await finalBillingData.save();

//         return {
//             success: true,
//             code: 200,
//             message: 'History updated successfully and total paid amount recalculated',
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: error.message || "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function dueAmountHistory(billId, token, { amount, paymentDate, paymentMethod }) {
    try {
        console.log("amount : paymentdate ", amount);

        const finalBillingData = await finalbillingModel.findById(billId);

        if (!finalBillingData) {
            return {
                success: false,
                code: 400,
                message: "Final Billing Data Not Found!",
            };
        }

        const consultantBillInfo = await consultantBillingModel.findOne({ _id: { $in: finalBillingData.billIds } });
        if (!consultantBillInfo) {
            return {
                success: false,
                code: 400,
                message: "Consultant Billing Data Not Found!",
            };
        }

        const authData = await AuthModel.findOne({ token });
        if (!authData || !authData._id) {
            return {
                success: false,
                status: 404,
                message: "User Not Found!"
            }
        }
        // console.log("authData._id",authData._id);

        consultantBillInfo.billGenerateBy = authData._id;
        await consultantBillInfo.save();

        // Calculate the total paid amount before the new payment
        const totalPaidAmountBefore = finalBillingData.history.reduce((total, entry) => {
            return total + parseInt(entry.amount); // Sum up all previous amounts in the history
        }, 0);

        // Calculate the new total paid amount
        const newTotalPaidAmount = totalPaidAmountBefore + parseInt(amount);

        // Keep the original totalAmount intact
        const remainAmount = finalBillingData.totalAmount - newTotalPaidAmount;

        // Get current time in HH:MM:SS format
        // const now = new Date();
        // const currentTime = now.toISOString().split('T')[1].split('.')[0]; // Extract HH:MM:SS

        // // Create a new payment date with current time
        // const fullPaymentDate = `${paymentDate}T${currentTime}Z`; // Combine date and time

        // Create a new history entry
        const newHistoryEntry = {
            amount: amount.toString(),
            paymentMethod: paymentMethod,
            paymentDate: paymentDate || Date.now(), // Use the full payment date with time
            remainAmount: remainAmount.toString(), // Save remainAmount inside history
        };

        // Push the new entry into the history array
        finalBillingData.history.push(newHistoryEntry);

        // Update the paid amount without affecting the totalAmount
        finalBillingData.paidAmount = newTotalPaidAmount.toString();

        // Save the updated finalBillingData
        await finalBillingData.save();

        return {
            success: true,
            code: 200,
            message: 'History updated successfully and total paid amount recalculated',
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}






async function deleteHistoryEntry(billId, historyId) {
    try {
        const finalBillingData = await finalbillingModel.findById(billId);
        if (!finalBillingData) {
            return {
                success: false,
                code: 400,
                message: "Final Billing Data Not Found!",
            }
        }

        const historyEntry = finalBillingData.history._id(historyId);
        if (!historyEntry) {
            return {
                success: false,
                code: 404,
                message: "History entry not found!",
            };
        }

        const updatedPaidAmount = parseInt(finalBillingData.paidAmount) + parseInt(historyEntry.amount);
        finalBillingData.paidAmount = updatedPaidAmount.toString();

        historyEntry.remove();

        await finalBillingData.save();

        return {
            success: true,
            code: 200,
            message: 'History entry deleted and paid amount updated successfully',
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function updateHistoryEntry(billId, historyId, { amount, paymentDate }) {
//     try {
//         const finalBillingData = await finalbillingModel.findById(billId);
//         if (!finalBillingData) {
//             return {
//                 success: false,
//                 code: 400,
//                 message: "Final Billing Data Not Found!",
//             };
//         }

//         const historyEntry = finalBillingData.history.id(historyId);
//         if (!historyEntry) {
//             return {
//                 success: false,
//                 code: 404,
//                 message: "History entry not found!",
//             };
//         }

//         const oldAmount = parseFloat(historyEntry.amount);
//         const newAmount = parseFloat(amount);
//         const updatedPaidAmount = parseFloat(finalBillingData.paidAmount) + (oldAmount - newAmount);
//         finalBillingData.paidAmount = updatedPaidAmount.toString();

//         historyEntry.amount = newAmount.toString();
//         historyEntry.paymentDate = paymentDate;

//         await finalBillingData.save();

//         return {
//             success: true,
//             code: 200,
//             message: 'History entry updated and paid amount adjusted successfully'
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: error.message || "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

async function getPatientdataInBilling(billId, serviceId) {
    try {

        const finalBillingData = await consultantBillingModel.findById(billId);
        if (!finalBillingData) {
            return {
                success: false,
                code: 400,
                message: "Final Billing Data Not Found!",
            };
        }
        const patientData = await patientModel.findById(finalBillingData.patientId);
        if (!patientData) {
            return {
                success: false,
                code: 400,
                message: "Patient Data Not Found!",
            };
        }

        const service = finalBillingData.packageServices.find(
            (service) => service._id.toString() === serviceId
        );
        if (!service) {
            return {
                success: false,
                code: 400,
                message: "Service Not Found!",
            };
        }
        const totalSeating = parseInt(service.seating);
        const bookedSeating = parseInt(finalBillingData.totalBookedSeating);
        const availableSeating = totalSeating - bookedSeating;
        return {
            success: true,
            code: 200,
            message: "Patient Data Retrieved Successfully",
            patientData: patientData,
            service: service,
            bookedSeating,
            availableSeating,

        }
    } catch (error) {
        console.error('Error:', error);
        return {
            message: error.message || "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function searchConsultantBillingWithType(searchQuery, patientId) {
    try {
        // Ensure page and limit are positive integers
        // page = Math.max(parseInt(page, 10), 1);
        // limit = Math.max(parseInt(limit, 10), 1);
        // const skip = (page - 1) * limit;

        // Initialize search filter
        let searchFilter = { $and: [] };

        // Add the patientId to the search filter
        if (patientId) {
            searchFilter.$and.push({ patientId: patientId });
        }

        // Add search query for billNumber or packageServices.servicesName if provided
        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { billNumber: { $regex: searchQuery, $options: 'i' } },
                    { serviceName: { $regex: searchQuery, $options: 'i' } },
                    { 'packageServices.servicesName': { $regex: searchQuery, $options: 'i' } }
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        // Get total count of documents matching the search criteria
        // const total = await consultantBillingModel.countDocuments(searchFilter);

        // Get the billings with pagination
        const billings = await consultantBillingModel.find(searchFilter)
        // .skip(skip)
        // .limit(limit);

        // Check if any billings are found
        if (billings.length === 0) {
            return {
                success: false,
                message: "No billings found matching your search criteria.",
                status: 404,
            };
        }

        // Return successful response with pagination details
        return {
            success: true,
            message: "BILLINGS RETRIEVED SUCCESSFULLY",
            Billings: billings,
            status: 200,
            // totalCount: total,
            // totalPages: Math.ceil(total / limit),
            // currentPage: page,
        };

    } catch (error) {
        console.error('Error in searchConsultantBillingWithType:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function getAllConsultantBillingsByBillingId(patientId, billingId) {
    try {
        let query = { patientId, _id: billingId, isenabled: 1 };
        // console.log("billingId", atientId);

        const billing = await consultantBillingModel.findOne(query);

        if (!billing) {
            return {
                success: false,
                message: "NO BILLING DATA FOUND!",
                status: 404,
            };
        }

        const finalBillingData = await finalbillingModel.findOne({
            billIds: billing._id,
            patientId: patientId
        });

        let totalAmountSum = 0;
        let totalPendingAmountSum = 0;
        let totalPaidAmountSum = 0;

        const sanitizeToNumber = (value) => {
            if (typeof value === 'string') {
                value = value.replace(/[^\d.-]/g, '');
            }
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        const totalAmount = sanitizeToNumber(finalBillingData?.totalAmount);
        const paidAmount = sanitizeToNumber(finalBillingData?.paidAmount);

        totalAmountSum += totalAmount;
        const pendingAmount = totalAmount - paidAmount;
        totalPendingAmountSum += pendingAmount;
        totalPaidAmountSum += paidAmount;

        const enrichedBilling = {
            ...billing._doc,  // Spread the consultant billing data
            finalBilling: finalBillingData || null,  // Attach the corresponding final billing data if found
            totalAmount,
            paidAmount,  // Add paidAmount to the billing object
            pendingAmount
        };

        console.log("totalPendingAmountSum", totalPendingAmountSum);
        console.log("totalPaidAmountSum", totalPaidAmountSum); // Log for debugging

        // Return the enriched billing with total, paid, and pending amounts
        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Billing: enrichedBilling,
            status: 200,
            totalAmountSum: totalAmountSum.toFixed(2),  // Total of all final billing amounts
            totalPaidAmountSum: totalPaidAmountSum.toFixed(2),  // Total of all paid amounts
            totalPendingAmountSum: totalPendingAmountSum.toFixed(2)  // Total of all pending (unpaid) amounts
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

// async function printReciptInfo(patientId, billingId, historyId) {
//     try {
//         const billData = await finalbillingModel.findOne({ patientId, _id: billingId });
//         if (!billData) {
//             return {
//                 success: false,
//                 message: "No billing found matching your search criteria.",
//                 status: 404,
//             };
//         }
//         const patientData = await patientModel.findById(patientId);

//         const historyData = billData.history.find(entry => entry._id.toString() === historyId);

//         if (!historyData || !historyData.amount) {
//             return {
//                 success: false,
//                 message: "No history found with the provided ID or invalid history amount.",
//                 status: 404,
//             };
//         }

//         const totalAmount = parseInt(historyData.amount) + parseInt(historyData.remainAmount);
//         const historyAmount = parseInt(historyData.amount) || 0;
//         const remainAmount = totalAmount-historyAmount;

//             const firstName = patientData.firstName
//             const middleName = patientData.middleName
//             const lastName = patientData.lastName
//             const gender = patientData.gender
//             const doctorName = patientData.doctorName
//             const state = patientData.state || null
//             const phoneNumber = patientData.phoneNumber
//             const address = patientData.address
//             const branch = patientData.branch
//             const reference = patientData.reference

//         const patientInfo = {
//             firstName,
//             middleName,
//             lastName,
//             gender,
//             doctorName,
//             state,
//             phoneNumber,
//             address,
//             branch,
//             reference,
//         }

//         return {
//             success: true,
//             message: "Data retrieved and total amount updated successfully.",
//             historyData,
//             totalAmount,
//             historyAmount,
//             remainAmount, 
//             patientInfo,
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
async function printReciptInfo(patientId, billingId, historyId) {
    try {
        const billData = await finalbillingModel.findOne({ patientId, _id: billingId });
        if (!billData) {
            return {
                success: false,
                message: "No billing found matching your search criteria.",
                status: 404,
            };
        }

        const patientData = await patientModel.findById(patientId);
        if (!patientData) {
            return {
                success: false,
                message: "No patient found with the provided ID.",
                status: 404,
            };
        }

        // Find the specific history entry by ID
        const historyData = billData.history.find(entry => entry._id.toString() === historyId);
        if (!historyData || !historyData.amount) {
            return {
                success: false,
                message: "No history found with the provided ID or invalid history amount.",
                status: 404,
            };
        }

        // Initialize variables to track amounts
        let totalAmount = parseInt(billData.totalAmount); // Total amount starts from bill's total
        let paidAmount = 0; // Initial paid amount is 0
        let currentHistoryAmount = 0;
        let remainAmount = totalAmount;

        // Traverse history to calculate amounts for each entry leading up to the one requested
        for (let entry of billData.history) {
            if (entry._id.toString() === historyId) {
                // This is the specific history entry we're looking for
                currentHistoryAmount = parseInt(entry.amount);
                remainAmount = parseInt(entry.remainAmount);
                break;
            }

            // Otherwise, calculate the cumulative paid amount and remaining amount
            paidAmount += parseInt(entry.amount);
            remainAmount = parseInt(entry.remainAmount);
        }

        // Patient Information
        const patientInfo = {
            firstName: patientData.firstName,
            middleName: patientData.middleName,
            lastName: patientData.lastName,
            gender: patientData.gender,
            doctorName: patientData.doctorName,
            state: patientData.state || null,
            phoneNumber: patientData.phoneNumber,
            address: patientData.address,
            branch: patientData.branch,
            reference: patientData.reference,
        };


        return {
            success: true,
            message: "Data retrieved and total amount updated successfully.",
            historyData: {
                historyAmount: currentHistoryAmount,
                remainAmount: remainAmount,
                // totalAmount: totalAmount,
                // paidAmount: paidAmount,
            },
            patientInfo,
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


// async function getprintReciptInfo(patientId, billingId, historyId,token) {
//     try {
//         const authData = await AuthModel.findOne({token});


//         if(!authData){
//             return {
//                 message: "Invalid Token",
//                 success: false,
//                 status: 401,
//             }
//         }
//         const billData = await finalbillingModel.findOne({ patientId, _id: billingId });
//         if (!billData) {
//             return {
//                 success: false,
//                 message: "No billing found matching your search criteria.",
//                 status: 404,
//             };
//         }

//         const patientData = await patientModel.findById(patientId);
//         if (!patientData) {
//             return {
//                 success: false,
//                 message: "No patient found with the provided ID.",
//                 status: 404,
//             };
//         }

//         // Find the specific history entry by ID
//         const historyData = billData.history.find(entry => entry._id.toString() === historyId);
//         if (!historyData || !historyData.amount) {
//             return {
//                 success: false,
//                 message: "No history found with the provided ID or invalid history amount.",
//                 status: 404,
//             };
//         }

//         // Initialize variables to track amounts
//         let totalAmount = parseInt(billData.totalAmount); // Total amount starts from bill's total
//         let paidAmount = 0; // Initial paid amount is 0
//         let currentHistoryAmount = 0;
//         let remainAmount = totalAmount;

//         // Traverse history to calculate amounts for each entry leading up to the one requested
//         for (let entry of billData.history) {
//             if (entry._id.toString() === historyId) {
//                 // This is the specific history entry we're looking for
//                 currentHistoryAmount = parseInt(entry.amount);
//                 remainAmount = parseInt(entry.remainAmount);
//                 break;
//             }

//             // Otherwise, calculate the cumulative paid amount and remaining amount
//             paidAmount += parseInt(entry.amount);
//             remainAmount = parseInt(entry.remainAmount);
//         }

//         // Patient Information
//         const patientInfo = {
//             firstName: patientData.firstName,
//             middleName: patientData.middleName,
//             lastName: patientData.lastName,
//             gender: patientData.gender,
//             doctorName: patientData.doctorName,
//             state: patientData.state || null,
//             phoneNumber: patientData.phoneNumber,
//             address: patientData.address,
//             branch: patientData.branch,
//             reference: patientData.reference,
//         };
//         // const historyData = billData.history.find(entry => entry._id.toString() === historyId);
//         const billId = billData.billIds[0];
//         console.log(billId);

//         const counsaltantBillInfo = await consultantBillingModel.findById(billId);
//         return {
//             success: true,
//             message: "Data retrieved and total amount updated successfully.",
//             historyData: {
//                 historyAmount: currentHistoryAmount,
//                 remainAmount: remainAmount,
//                 authData: authData.name
//                 // auth: authData.name
//                 // totalAmount: totalAmount,
//                 // paidAmount: paidAmount,
//             },
//             patientInfo,
//             counsaltantBillInfo,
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

async function getprintReciptInfo(patientId, billingId, token, appointmentId) {
    try {
        const authData = await AuthModel.findOne({ token });

        if (!authData) {
            return {
                message: "Invalid Token",
                success: false,
                status: 401,
            };
        }
        console.log("billId", billingId)
        let billData
        if (billingId != null && billingId != "null" && billingId != 'undefined' && billingId != undefined) {

            billData = await finalbillingModel.findOne({ patientId, _id: billingId });
            if (!billData) {
                return {
                    success: false,
                    message: "No billing found matching your search criteria.",
                    status: 404,
                };
            }
        }

        const patientData = await patientModel.findById(patientId);
        if (!patientData) {
            return {
                success: false,
                message: "No patient found with the provided ID.",
                status: 404,
            };
        }

        const appointmentData = await appointmentModel.findById(appointmentId);
        if (!appointmentData) {
            return {
                success: false,
                message: "No appointment found with the provided ID.",
                status: 404
            }
        }

        // Initialize variables to track amounts
        let totalAmount = parseInt(billData.totalAmount); // Total amount from the bill
        let paidAmount = 0; // Total paid amount
        let remainAmount = totalAmount; // Remaining amount starts as the total amount

        // Traverse all history entries to calculate amounts
        const historyDetails = billData.history.map(entry => {
            const historyAmount = parseInt(entry.amount);
            remainAmount = parseInt(entry.remainAmount);
            paidAmount += historyAmount;

            return {
                date: entry.date,
                amount: historyAmount,
                remainAmount: remainAmount,
                paymentMode: entry.paymentMode,
                paymentDate: entry.paymentDate,
                paymentMethod: entry?.paymentMethod,
            };
        });

        // Patient Information
        const patientInfo = {
            firstName: patientData.firstName,
            middleName: patientData.middleName,
            lastName: patientData.lastName,
            gender: patientData.gender,
            doctorName: patientData.doctorName,
            state: patientData.state || null,
            phoneNumber: patientData.phoneNumber,
            address: appointmentData.branchAddress,
            branch: patientData.branch,
            reference: patientData.reference,
            billRemark: billData.billRemark,
        };

        console.log("patientInfo", patientInfo);

        const billId = billData.billIds[0]; // Assuming billIds is an array and you're using the first one
        const consultantBillInfo = await consultantBillingModel.findById(billId);

        return {
            success: true,
            message: "Data retrieved successfully.",
            historyData: historyDetails, // Return all history entries
            totalAmount: totalAmount, // Total amount from the billing
            paidAmount: paidAmount, // Total paid amount so far
            remainAmount: remainAmount, // Remaining amount after all payments
            patientInfo,
            consultantBillInfo,
            type: consultantBillInfo.type,
            authData: authData.name,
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


async function getPackageServicesData(patientId) {
    try {
        const serviceData = await consultantBillingModel.find({ patientId: patientId, type: "PACKAGE" });
        if (!serviceData) {
            return {
                message: "No package services found for the patient.",
                success: false,
                status: 404,
            }
        }
        return {
            message: "Package services data retrieved successfully.",
            success: true,
            status: 200,
            data: serviceData,
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// async function getPeymentReport(date, startDate , endDate) {
//     try {


//         console.log("datedatedate", date , startDate , endDate)
//         let startOfDay; 
//         let endOfDay;
//         if(startDate != undefined && endDate != undefined){
//             const filterDateStart = new Date(startDate);
//             const filterDateEnd = new Date(endDate);

//             startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));
//         }else {
//             const filterDate = new Date(date);
//             startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));
//         }


//         const query = {
//             "history.paymentDate": {
//                 $gte: startOfDay,
//                 $lt: endOfDay
//             }
//         };

//         const result = await finalbillingModel.aggregate([
//             { 
//                 $match: query 
//             },
//             {
//                 $project: {
//                     // Keep other fields from the document (e.g., patient details)
//                     // otherFields: 1,
//                     billIds: "$billIds",
//                     patientId: "$patientId",
//                     // Use $filter to only return `history` elements within the date range
//                     history: {
//                         $filter: {
//                             input: "$history",
//                             as: "historyItem",
//                             cond: {
//                                 $and: [
//                                     { $gte: ["$$historyItem.paymentDate", startOfDay] },
//                                     { $lt: ["$$historyItem.paymentDate", endOfDay] }
//                                 ]
//                             }
//                         }
//                     }
//                 }
//             }
//         ]);


//         const finalResult = [];
//         let totalAmount = 0;
//         let totalPaidAmount = 0;
//         let totalDueAmount = 0;
//         for (const element of result) {

//             const findPatint = await patientModel.findOne({
//                 _id: new mongoose.Types.ObjectId(element?.patientId)
//             });

//             const findBill = await consultantBillingModel.findOne({
//                 _id: new mongoose.Types.ObjectId(element?.billIds[0])
//             })

//             for (const elementOfInner of element?.history) {

//                 totalAmount += parseInt(findBill?.totalAmount ? findBill?.totalAmount : 0);
//                 totalPaidAmount += parseInt(elementOfInner?.amount ? elementOfInner?.amount : 0);
//                 totalDueAmount += parseInt(elementOfInner?.remainAmount ? elementOfInner?.remainAmount : 0);

//                 finalResult.push ({
//                     date : elementOfInner?.paymentDate,
//                     billNo : findBill?.billNumber,
//                     name: findPatint?.firstName + ' ' + findPatint?.lastName,
//                     phoneNumber : findPatint?.phoneNumber,
//                     serviceName : findBill?.serviceName,
//                     packageName: findBill?.packageName,
//                     billType: findBill?.type,
//                     totalAmount: findBill?.totalAmount,
//                     paidAmount: elementOfInner?.amount,
//                     dueAmount: elementOfInner?.remainAmount,
//                     branch: findPatint?.branch
//                 })
//             }
//         }
//         return {
//             finalResult,
//             totalAmount,
//             totalPaidAmount,
//             totalDueAmount,
//             totalRecord : finalResult?.length,
//             message: "Bill data retrieved successfully.",
//             success: true,
//             status: 200,
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

// async function getPeymentReport(date, startDate, endDate, type) {
//     try {
//         // console.log("date, startDate, endDate, type:", date, startDate, endDate, type);
//         let startOfDay;
//         let endOfDay;

//         if (startDate !== undefined && endDate !== undefined) {
//             const filterDateStart = new Date(startDate);
//             const filterDateEnd = new Date(endDate);

//             startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));
//         } else {
//             const filterDate = new Date(date);
//             startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));
//         }

//         const query = {
//             "history.paymentDate": {
//                 $gte: startOfDay,
//                 $lt: endOfDay
//             }
//         };

//         // Aggregate from finalbillingModel
//         const result = await finalbillingModel.aggregate([
//             {
//                 $match: query
//             },
//             {
//                 $project: {
//                     billIds: 1,
//                     patientId: 1,
//                     history: {
//                         $filter: {
//                             input: "$history",
//                             as: "historyItem",
//                             cond: {
//                                 $and: [
//                                     { $gte: ["$$historyItem.paymentDate", startOfDay] },
//                                     { $lt: ["$$historyItem.paymentDate", endOfDay] }
//                                 ]
//                             }
//                         }
//                     }
//                 }
//             },
//             // Perform lookup to join consultantBillingModel
//             {
//                 $lookup: {
//                     from: "consultantbillings", // Adjust the collection name if necessary
//                     localField: "billIds",
//                     foreignField: "_id",
//                     as: "billingDetails"
//                 }
//             },
//             // Unwind the billingDetails array
//             {
//                 $unwind: "$billingDetails"
//             },
//             // Filter by `type` if provided
//             ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
//         ]);

//         const finalResult = [];
//         let totalAmount = 0;
//         let totalPaidAmount = 0;
//         let totalDueAmount = 0;

//         for (const element of result) {
//             const findPatint = await patientModel.findOne({
//                 _id: new mongoose.Types.ObjectId(element?.patientId)
//             });

//             const findBill = element.billingDetails;

//             for (const elementOfInner of element?.history) {
//                 totalAmount += parseInt(findBill?.totalAmount || 0);
//                 totalPaidAmount += parseInt(elementOfInner?.amount || 0);
//                 totalDueAmount += parseInt(elementOfInner?.remainAmount || 0);

//                 finalResult.push({
//                     date: elementOfInner?.paymentDate,
//                     billNo: findBill?.billNumber,
//                     name: findPatint?.firstName + ' ' + findPatint?.lastName,
//                     phoneNumber: findPatint?.phoneNumber,
//                     serviceName: findBill?.serviceName,
//                     packageName: findBill?.packageName,
//                     billType: findBill?.type,
//                     totalAmount: findBill?.totalAmount,
//                     paidAmount: elementOfInner?.amount,
//                     dueAmount: elementOfInner?.remainAmount,
//                     branch: findPatint?.branch
//                 });
//             }
//         }

//         return {
//             finalResult,
//             totalAmount,
//             totalPaidAmount,
//             totalDueAmount,
//             totalRecord: finalResult?.length,
//             message: "Bill data retrieved successfully.",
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


// async function getPeymentReport(date, startDate, endDate, type) {
//     try {
//         let query = {}; // Default query to retrieve all records
//         let startOfDay;
//         let endOfDay;

//         if (startDate !== undefined && endDate !== undefined) {
//             // If startDate and endDate are provided, filter by date range
//             const filterDateStart = new Date(startDate);
//             const filterDateEnd = new Date(endDate);

//             startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         } else if (date !== undefined) {
//             // If only a specific date is provided, filter by that date
//             const filterDate = new Date(date);
//             startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         }

//         // Aggregate from finalbillingModel based on the query
//         const result = await finalbillingModel.aggregate([
//             {
//                 $match: query
//             },
//             {
//                 $project: {
//                     billIds: 1,
//                     patientId: 1,
//                     history: {
//                         $filter: {
//                             input: "$history",
//                             as: "historyItem",
//                             cond: {
//                                 $and: [
//                                     { $gte: ["$$historyItem.paymentDate", startOfDay || new Date(0)] },
//                                     { $lt: ["$$historyItem.paymentDate", endOfDay || new Date()] }
//                                 ]
//                             }
//                         }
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
//                     preserveNullAndEmptyArrays: true // This ensures that even if there are no matching billing details, the aggregation doesn't fail
//                 }
//             },
//             ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
//         ]);

//         if (!result || result.length === 0) {
//             return {
//                 finalResult: [],
//                 totalAmount: 0,
//                 totalPaidAmount: 0,
//                 totalDueAmount: 0,
//                 totalRecord: 0,
//                 message: "No data found.",
//                 success: true,
//                 status: 200,
//             };
//         }

//         const finalResult = [];
//         let totalAmount = 0;
//         let totalPaidAmount = 0;
//         let totalDueAmount = 0;

//         for (const element of result) {
//             // Null check for element
//             if (!element) continue;

//             const findPatient = await patientModel.findOne({
//                 _id: new mongoose.Types.ObjectId(element?.patientId)
//             });

//             const findBill = element.billingDetails;

//             if (!findPatient || !findBill) continue; // Skip if patient or billing details are not found

//             for (const elementOfInner of element?.history || []) { // Add default empty array if history is null
//                 totalAmount += parseInt(findBill?.totalAmount || findBill?.serviceTotal ||0);
//                 totalPaidAmount += parseInt(elementOfInner?.amount || 0);
//                 totalDueAmount += parseInt(elementOfInner?.remainAmount || 0);

//                 finalResult.push({
//                     date: elementOfInner?.paymentDate,
//                     billNo: findBill?.billNumber,
//                     name: findPatient?.firstName + ' ' + findPatient?.lastName,
//                     phoneNumber: findPatient?.phoneNumber,
//                     serviceName: findBill?.serviceName,
//                     packageName: findBill?.packageName,
//                     billType: findBill?.type,
//                     totalAmount: findBill?.totalAmount || findBill?.serviceTotal,
//                     paidAmount: elementOfInner?.amount,
//                     dueAmount: elementOfInner?.remainAmount,
//                     branch: findPatient?.branch
//                 });
//             }
//         }

//         return {
//             finalResult,
//             totalAmount,
//             totalPaidAmount,
//             totalDueAmount,
//             totalRecord: finalResult?.length,
//             message: "Bill data retrieved successfully.",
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

// async function getPeymentReport(date, startDate, endDate, type, paymentType,page,limit,searchQuery) {
//     try {
//         let query = {}; // Default query to retrieve all records
//         let startOfDay;
//         let endOfDay;

//         if (startDate !== undefined && endDate !== undefined) {
//             // If startDate and endDate are provided, filter by date range
//             const filterDateStart = new Date(startDate);
//             const filterDateEnd = new Date(endDate);

//             startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         } else if (date !== undefined) {
//             // If only a specific date is provided, filter by that date
//             const filterDate = new Date(date);
//             startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         }

//         // Aggregate from finalbillingModel based on the query
//         const result = await finalbillingModel.aggregate([
//             {
//                 $match: query
//             },
//             {
//                 $project: {
//                     billIds: 1,
//                     patientId: 1,
//                     history: {
//                         $filter: {
//                             input: "$history",
//                             as: "historyItem",
//                             cond: {
//                                 $and: [
//                                     { $gte: ["$$historyItem.paymentDate", startOfDay || new Date(0)] },
//                                     { $lt: ["$$historyItem.paymentDate", endOfDay || new Date()] }
//                                 ]
//                             }
//                         }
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
//                     preserveNullAndEmptyArrays: true // This ensures that even if there are no matching billing details, the aggregation doesn't fail
//                 }
//             },
//             ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
//         ]);

//         if (!result || result.length === 0) {
//             return {
//                 finalResult: [],
//                 totalAmount: 0,
//                 totalPaidAmount: 0,
//                 totalDueAmount: 0,
//                 totalRecord: 0,
//                 message: "No data found.",
//                 success: true,
//                 status: 200,
//             };
//         }

//         const finalResult = [];
//         let totalAmount = 0;
//         let totalPaidAmount = 0;
//         let totalDueAmount = 0;

//         const processedBills = new Set(); // To track processed bill numbers
//         const latestDueAmountByBill = {}; // To track the latest dueAmount for each billNo

//         // Collect all the billGenerateBy IDs from the result to retrieve auth names
//         const authIds = result.map(element => element.billingDetails?.billGenerateBy).filter(Boolean);
//         const authData = await AuthModel.find({ _id: { $in: authIds } });

//         for (const element of result) {
//             if (!element) continue;

//             const findPatient = await patientModel.findOne({
//                 _id: new mongoose.Types.ObjectId(element?.patientId)
//             });

//             const findBill = element.billingDetails;

//             if (!findPatient || !findBill) continue;

//             // Find the authName based on billGenerateBy
//             const billGenerateBy = findBill?.billGenerateBy;
//             const authInfo = authData.find(auth => auth._id.toString() === billGenerateBy?.toString());
//             const authName = authInfo ? authInfo.name : 'Unknown';

//             for (const elementOfInner of element?.history || []) {
//                 const billNo = findBill?.billNumber;

//                 if (!processedBills.has(billNo)) {
//                     totalAmount += parseInt(findBill?.totalAmount || findBill?.serviceTotal || 0);
//                     processedBills.add(billNo);
//                 }

//                 totalPaidAmount += parseInt(elementOfInner?.amount || 0);

//                 latestDueAmountByBill[billNo] = parseInt(elementOfInner?.remainAmount || 0);

//                 finalResult.push({
//                     date: elementOfInner?.paymentDate, // Ensure this is a Date object or timestamp
//                     billNo: billNo,
//                     name: findPatient?.firstName + ' ' + findPatient?.lastName,
//                     phoneNumber: findPatient?.phoneNumber,
//                     serviceName: findBill?.serviceName,
//                     packageName: findBill?.packageName,
//                     billType: findBill?.type,
//                     totalAmount: parseInt(findBill?.totalAmount || findBill?.serviceTotal),
//                     paidAmount: parseInt(elementOfInner?.amount),
//                     dueAmount: parseInt(elementOfInner?.remainAmount),
//                     paymentMethod: elementOfInner?.paymentMethod,
//                     branch: findPatient?.branch,
//                     billGenerateBy: authName // Add auth name here
//                 });
//             }
//         }

//         totalDueAmount = Object.values(latestDueAmountByBill).reduce((sum, due) => sum + due, 0);

//         // Sort finalResult by date in descending order
//         finalResult.sort((a, b) => new Date(b.date) - new Date(a.date));

//         return {
//             finalResult,
//             totalAmount,
//             totalPaidAmount,
//             totalDueAmount,
//             totalRecord: finalResult?.length,
//             message: "Bill data retrieved successfully.",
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
const getStaffName = async (staffId) => {
    if (!staffId) return "";
    try {
        const staff = await AuthModel.findById(staffId).select("name");
        return staff?.name || "";
    } catch (err) {
        return "";
    }
};
const getPeymentReport = async (date, startDate, endDate, type, page, limit, paymentType, searchQuery) => {
    try {
        const finalBills = await finalbillingModel.find()
            .populate({
                path: "billIds",
                model: "consultantBilling"
            })
            .populate("patientId", "firstName lastName phoneNumber branch")
            .lean();

        let fullReport = [];

        for (const bill of finalBills) {
            const billingInfo = bill.billIds[0];
            if (!billingInfo) continue;

            const totalAmount = parseFloat(bill.totalAmount || "0");

            let cumulativePaid = 0;
            let previousDue = totalAmount;

            for (const history of bill.history) {
                const paidAmount = parseFloat(history.amount || "0");
                cumulativePaid += paidAmount;
                const dueAmount = previousDue - paidAmount;

                const billGenerateBy = await getStaffName(billingInfo.billGenerateBy);

                const entry = {
                    _id: bill._id,
                    billId: billingInfo._id,
                    billNo: billingInfo.billNumber || "",
                    patientName: `${bill.patientId?.firstName || ""} ${bill.patientId?.lastName || ""}`.trim(),
                    phoneNumber: bill.patientId?.phoneNumber || "",
                    serviceName: billingInfo.serviceName || "-",
                    billType: billingInfo.type || "",
                    totalAmount: previousDue,
                    paidAmount,
                    cumulativePaid,
                    dueAmount,
                    paymentMethod: history.paymentMethod || "-",
                    branch: bill.patientId?.branch || "",
                    date: history.paymentDate,
                    billGenerateBy
                };

                previousDue = dueAmount;
                fullReport.push(entry);
            }
        }

        // 🔍 Apply Filters
        let filteredReport = fullReport.filter(item => {
            let match = true;

            if (searchQuery) {
                const s = searchQuery.toLowerCase();
                match = item.patientName.toLowerCase().includes(s) ||
                    item.phoneNumber.includes(s) ||
                    item.billNo.toLowerCase().includes(s);
            }

            if (match && type) {
                match = item.billType === type;
            }

            if (match && paymentType) {
                match = item.paymentMethod === paymentType;
            }

            if (match && date) {
                match = new Date(item.date).toDateString() === new Date(date).toDateString();
            }

            if (match && startDate && endDate) {
                const d = new Date(item.date);
                const start = new Date(startDate);
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999); // include full day
                match = d >= start && d <= end;
            }


            return match;
        });

        // 📊 Filter-wise Totals
        //   let filteredTotalAmount = 0;
        //   let filteredPaidAmount = 0;

        //   for (const entry of filteredReport) {
        //     filteredTotalAmount += entry.totalAmount || 0;
        //     filteredPaidAmount += entry.paidAmount || 0;
        //   }

        //   const filteredDueAmount = filteredTotalAmount - filteredPaidAmount;

        let filteredPaidAmount = 0;
        let uniqueBills = new Map();

        for (const entry of filteredReport) {
            filteredPaidAmount += entry.paidAmount || 0;

            if (!uniqueBills.has(entry._id)) {
                uniqueBills.set(entry._id, entry.totalAmount || 0);
            }
        }

        const filteredTotalAmount = Array.from(uniqueBills.values()).reduce((sum, val) => sum + val, 0);
        const filteredDueAmount = filteredTotalAmount - filteredPaidAmount;

        // 📅 Sort by date in descending order
        filteredReport.sort((a, b) => new Date(b.date) - new Date(a.date));

        // 📃 Apply Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const paginatedReport = filteredReport.slice(startIndex, endIndex);


        return {
            status: 200,
            success: true,
            data: paginatedReport,
            total: filteredReport.length, // total before pagination
            currentPage: page,
            totalPages: Math.ceil(filteredReport.length / limit),
            totals: {
                overallTotalAmount: filteredTotalAmount,
                overallPaidAmount: filteredPaidAmount,
                overallDueAmount: filteredDueAmount
            }
        };

    } catch (error) {
        console.error("Error in ConsultantBillingService.getPeymentReport:", error);
        return {
            status: 500,
            success: false,
            message: "Failed to fetch payment report"
        };
    }
};
// const getPeymentReport = async (date, startDate, endDate, type, paymentType, page, limit, searchQuery) => {
//     try {
//         const finalBills = await finalbillingModel.find()
//             .populate({
//                 path: "billIds",
//                 model: "consultantBilling"
//             })
//             .populate("patientId", "firstName lastName phoneNumber branch")
//             .lean();

//         let fullReport = [];
//         let overallTotal = 0;
//         let overallPaid = 0;

//         for (const bill of finalBills) {
//             const billingInfo = bill.billIds[0];
//             if (!billingInfo) continue;

//             const totalAmount = parseFloat(bill.totalAmount || "0");
//             overallTotal += totalAmount;

//             let cumulativePaid = 0;
//             let previousDue = totalAmount;

//             for (const history of bill.history) {
//                 const paidAmount = parseFloat(history.amount || "0");
//                 cumulativePaid += paidAmount;
//                 const dueAmount = previousDue - paidAmount;

//                 overallPaid += paidAmount;

//                 const billGenerateBy = await getStaffName(billingInfo.billGenerateBy);

//                 const entry = {
//                     _id: bill._id,
//                     billId: billingInfo._id,
//                     billNo: billingInfo.billNumber || "",
//                     patientName: `${bill.patientId?.firstName || ""} ${bill.patientId?.lastName || ""}`.trim(),
//                     phoneNumber: bill.patientId?.phoneNumber || "",
//                     serviceName: billingInfo.serviceName || "-",
//                     billType: billingInfo.type || "",
//                     totalAmount: previousDue,
//                     paidAmount,
//                     cumulativePaid,
//                     dueAmount,
//                     paymentMethod: history.paymentMethod || "-",
//                     branch: bill.patientId?.branch || "",
//                     date: history.paymentDate,
//                     billGenerateBy
//                 };

//                 previousDue = dueAmount;
//                 fullReport.push(entry);
//             }
//         }

//         // 🔍 Apply Filters
//         let filteredReport = fullReport.filter(item => {
//             let match = true;

//             if (searchQuery) {
//                 const s = searchQuery.toLowerCase();
//                 match = item.patientName.toLowerCase().includes(s) ||
//                     item.phoneNumber.includes(s) ||
//                     item.billNo.toLowerCase().includes(s);
//             }

//             if (match && type) {
//                 match = item.billType === type;
//             }

//             if (match && paymentType) {
//                 match = item.paymentMethod === paymentType;
//             }

//             if (match && date) {
//                 match = new Date(item.date).toDateString() === new Date(date).toDateString();
//             }

//             if (match && startDate && endDate) {
//                 const d = new Date(item.date);
//                 match = d >= new Date(startDate) && d <= new Date(endDate);
//             }

//             return match;
//         });

//         const totalFiltered = filteredReport.length;

//         // 📄 Pagination
//         const paginatedData = filteredReport.slice((page - 1) * limit, page * limit);

//         return {
//             status: 200,
//             success: true,
//             data: paginatedData,
//             totals: {
//                 overallTotalAmount: overallTotal,
//                 overallPaidAmount: overallPaid,
//                 overallDueAmount: overallTotal - overallPaid
//             },
//             pagination: {
//                 total: totalFiltered,
//                 page,
//                 limit,
//                 pages: Math.ceil(totalFiltered / limit)
//             }
//         };
//     } catch (error) {
//         console.error("Error in ConsultantBillingService.getPeymentReport:", error);
//         return {
//             status: 500,
//             success: false,
//             message: "Failed to fetch payment report"
//         };
//     }
// };



// // 🔧 Utility to fetch staff name
// const getStaffName = async (staffId) => {
//     if (!staffId) return "";
//     try {
//         const staff = await AuthModel.findById(staffId).select("name");
//         return staff?.name || "";
//     } catch (err) {
//         return "";
//     }
// };


// const getPeymentReportex = async (date, startDate, endDate, type, paymentType, searchQuery) => {
//     try {
//         const finalBills = await finalbillingModel.find()
//             .populate({
//                 path: "billIds",
//                 model: "consultantBilling"
//             })
//             .populate("patientId", "firstName lastName phoneNumber branch")
//             .lean();

//         let fullReport = [];

//         for (const bill of finalBills) {
//             const billingInfo = bill.billIds[0];
//             if (!billingInfo) continue;

//             const totalAmount = parseFloat(bill.totalAmount || "0");

//             let cumulativePaid = 0;
//             let previousDue = totalAmount;

//             for (const history of bill.history) {
//                 const paidAmount = parseFloat(history.amount || "0");
//                 cumulativePaid += paidAmount;
//                 const dueAmount = previousDue - paidAmount;

//                 const billGenerateBy = await getStaffName(billingInfo.billGenerateBy);

//                 const entry = {
//                     _id: bill._id,
//                     billId: billingInfo._id,
//                     billNo: billingInfo.billNumber || "",
//                     patientName: `${bill.patientId?.firstName || ""} ${bill.patientId?.lastName || ""}`.trim(),
//                     phoneNumber: bill.patientId?.phoneNumber || "",
//                     serviceName: billingInfo.serviceName || "-",
//                     billType: billingInfo.type || "",
//                     totalAmount: previousDue,
//                     paidAmount,
//                     cumulativePaid,
//                     dueAmount,
//                     paymentMethod: history.paymentMethod || "-",
//                     branch: bill.patientId?.branch || "",
//                     date: history.paymentDate,
//                     billGenerateBy
//                 };

//                 previousDue = dueAmount;
//                 fullReport.push(entry);
//             }
//         }

//         // 🔍 Apply Filters
//         let filteredReport = fullReport.filter(item => {
//             let match = true;

//             if (searchQuery) {
//                 const s = searchQuery.toLowerCase();
//                 match = item.patientName.toLowerCase().includes(s) ||
//                     item.phoneNumber.includes(s) ||
//                     item.billNo.toLowerCase().includes(s);
//             }

//             if (match && type) {
//                 match = item.billType === type;
//             }

//             if (match && paymentType) {
//                 match = item.paymentMethod === paymentType;
//             }

//             if (match && date) {
//                 match = new Date(item.date).toDateString() === new Date(date).toDateString();
//             }

//             if (match && startDate && endDate) {
//                 const d = new Date(item.date);
//                 match = d >= new Date(startDate) && d <= new Date(endDate);
//             }

//             return match;
//         });

//         // 📊 Filter-wise Totals
//         //   let filteredTotalAmount = 0;
//         //   let filteredPaidAmount = 0;

//         //   for (const entry of filteredReport) {
//         //     filteredTotalAmount += entry.totalAmount || 0;
//         //     filteredPaidAmount += entry.paidAmount || 0;
//         //   }

//         //   const filteredDueAmount = filteredTotalAmount - filteredPaidAmount;

//         let filteredPaidAmount = 0;
//         let uniqueBills = new Map();

//         for (const entry of filteredReport) {
//             filteredPaidAmount += entry.paidAmount || 0;

//             if (!uniqueBills.has(entry._id)) {
//                 uniqueBills.set(entry._id, entry.totalAmount || 0);
//             }
//         }

//         const filteredTotalAmount = Array.from(uniqueBills.values()).reduce((sum, val) => sum + val, 0);
//         const filteredDueAmount = filteredTotalAmount - filteredPaidAmount;


//         return {
//             status: 200,
//             success: true,
//             data: filteredReport, // full data without pagination
//             totals: {
//                 overallTotalAmount: filteredTotalAmount,
//                 overallPaidAmount: filteredPaidAmount,
//                 overallDueAmount: filteredDueAmount
//             }
//         };
//     } catch (error) {
//         console.error("Error in ConsultantBillingService.getPeymentReport:", error);
//         return {
//             status: 500,
//             success: false,
//             message: "Failed to fetch payment report"
//         };
//     }
// };



//========== get paymentreport export ===============



const getPeymentReportExport = async (date, startDate, endDate, type, paymentType, searchQuery) => {
    try {

        const finalBills = await finalbillingModel.find()
            .populate({
                path: "billIds",
                model: "consultantBilling"
            })
            .populate("patientId", "firstName lastName phoneNumber branch")
            .lean();

        let fullReport = [];

        for (const bill of finalBills) {
            const billingInfo = bill.billIds[0];
            if (!billingInfo) continue;

            const totalAmount = parseFloat(bill.totalAmount || "0");

            let cumulativePaid = 0;
            let previousDue = totalAmount;

            for (const history of bill.history) {
                const paidAmount = parseFloat(history.amount || "0");
                cumulativePaid += paidAmount;
                const dueAmount = previousDue - paidAmount;

                const billGenerateBy = await getStaffName(billingInfo.billGenerateBy);

                const entry = {
                    _id: bill._id,
                    billId: billingInfo._id,
                    billNo: billingInfo.billNumber || "",
                    patientName: `${bill.patientId?.firstName || ""} ${bill.patientId?.lastName || ""}`.trim(),
                    phoneNumber: bill.patientId?.phoneNumber || "",
                    serviceName: billingInfo.serviceName || "-",
                    billType: billingInfo.type || "",
                    totalAmount: previousDue,
                    paidAmount,
                    cumulativePaid,
                    dueAmount,
                    paymentMethod: history.paymentMethod || "-",
                    branch: bill.patientId?.branch || "",
                    date: history.paymentDate,
                    billGenerateBy
                };

                previousDue = dueAmount;
                fullReport.push(entry);
            }
        }

        // 🔍 Apply Filters
        let filteredReport = fullReport.filter(item => {
            let match = true;

            if (searchQuery) {
                const s = searchQuery.toLowerCase();
                match = item.patientName.toLowerCase().includes(s) ||
                    item.phoneNumber.includes(s) ||
                    item.billNo.toLowerCase().includes(s);
            }

            if (match && type) {
                match = item.billType === type;
            }

            if (match && paymentType) {
                match = item.paymentMethod === paymentType;
            }

            if (match && date) {
                match = new Date(item.date).toDateString() === new Date(date).toDateString();
            }

            if (match && startDate && endDate) {
                const d = new Date(item.date);
                const start = new Date(startDate);
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999); // include full day
                match = d >= start && d <= end;
            }

            return match;
        });

        // 📊 Totals
        let filteredPaidAmount = 0;
        let uniqueBills = new Map();

        for (const entry of filteredReport) {
            filteredPaidAmount += entry.paidAmount || 0;

            if (!uniqueBills.has(entry._id)) {
                uniqueBills.set(entry._id, entry.totalAmount || 0);
            }
        }

        const filteredTotalAmount = Array.from(uniqueBills.values()).reduce((sum, val) => sum + val, 0);
        const filteredDueAmount = filteredTotalAmount - filteredPaidAmount;

        // 📅 Sort by date in descending order
        filteredReport.sort((a, b) => new Date(b.date) - new Date(a.date));

        return {
            status: 200,
            success: true,
            data: filteredReport, // no pagination
            total: filteredReport.length,
            totals: {
                overallTotalAmount: filteredTotalAmount,
                overallPaidAmount: filteredPaidAmount,
                overallDueAmount: filteredDueAmount
            }
        };

    } catch (error) {
        console.error("Error in ConsultantBillingService.getPeymentReport:", error);
        return {
            status: 500,
            success: false,
            message: "Failed to fetch payment report"
        };
    }
};


async function getPeymentReportDashboard(date, startDate, endDate, type) {
    try {
        let query = {}; // Default query to retrieve all records
        let startOfDay;
        let endOfDay;

        if (startDate !== undefined && endDate !== undefined) {
            // If startDate and endDate are provided, filter by date range
            const filterDateStart = new Date(startDate);
            const filterDateEnd = new Date(endDate);

            startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
            endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));

            query = {
                "history.paymentDate": {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            };
        } else if (date !== undefined) {
            // If only a specific date is provided, filter by that date but include all records until today
            const filterDate = new Date(date);
            // startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
            startOfDay = new Date(0);

            endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999)); // Set endOfDay to now (today)

            query = {
                "history.paymentDate": {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            };
        } else {
            // If no date is provided, get all records up to today
            startOfDay = new Date(0); // Start from the earliest possible date (Epoch)
            endOfDay = new Date(); // End at the current date (today)

            query = {
                "history.paymentDate": {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            };
        }

        // Aggregate from finalbillingModel based on the query
        const result = await finalbillingModel.aggregate([
            {
                $match: query
            },
            {
                $project: {
                    billIds: 1,
                    patientId: 1,
                    history: {
                        $filter: {
                            input: "$history",
                            as: "historyItem",
                            cond: {
                                $and: [
                                    { $gte: ["$$historyItem.paymentDate", startOfDay || new Date(0)] },
                                    { $lt: ["$$historyItem.paymentDate", endOfDay || new Date()] }
                                ]
                            }
                        }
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
                    preserveNullAndEmptyArrays: true // This ensures that even if there are no matching billing details, the aggregation doesn't fail
                }
            },
            ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
        ]);

        if (!result || result.length === 0) {
            return {
                finalResult: [],
                totalAmount: 0,
                totalPaidAmount: 0,
                totalDueAmount: 0,
                totalRecord: 0,
                message: "No data found.",
                success: true,
                status: 200,
            };
        }

        const finalResult = [];
        let totalAmount = 0;
        let totalPaidAmount = 0;
        let totalDueAmount = 0;

        const processedBills = new Set(); // To track processed bill numbers
        const latestDueAmountByBill = {}; // To track the latest dueAmount for each billNo

        // Collect all the billGenerateBy IDs from the result to retrieve auth names
        const authIds = result.map(element => element.billingDetails?.billGenerateBy).filter(Boolean);
        const authData = await AuthModel.find({ _id: { $in: authIds } });

        for (const element of result) {
            if (!element) continue;

            const findPatient = await patientModel.findOne({
                _id: new mongoose.Types.ObjectId(element?.patientId)
            });

            const findBill = element.billingDetails;

            if (!findPatient || !findBill) continue;

            // Find the authName based on billGenerateBy
            const billGenerateBy = findBill?.billGenerateBy;
            const authInfo = authData.find(auth => auth._id.toString() === billGenerateBy?.toString());
            const authName = authInfo ? authInfo.name : 'Unknown';

            for (const elementOfInner of element?.history || []) {
                const billNo = findBill?.billNumber;

                if (!processedBills.has(billNo)) {
                    totalAmount += parseInt(findBill?.totalAmount || findBill?.serviceTotal || 0);
                    processedBills.add(billNo);
                }

                totalPaidAmount += parseInt(elementOfInner?.amount || 0);

                latestDueAmountByBill[billNo] = parseInt(elementOfInner?.remainAmount || 0);

                finalResult.push({
                    date: elementOfInner?.paymentDate, // Ensure this is a Date object or timestamp
                    billNo: billNo,
                    name: findPatient?.firstName + ' ' + findPatient?.lastName,
                    phoneNumber: findPatient?.phoneNumber,
                    serviceName: findBill?.serviceName,
                    packageName: findBill?.packageName,
                    billType: findBill?.type,
                    totalAmount: parseInt(findBill?.totalAmount || findBill?.serviceTotal),
                    paidAmount: parseInt(elementOfInner?.amount),
                    dueAmount: parseInt(elementOfInner?.remainAmount),
                    paymentMethod: elementOfInner?.paymentMethod,
                    branch: findPatient?.branch,
                    billGenerateBy: authName // Add auth name here
                });
            }
        }

        totalDueAmount = Object.values(latestDueAmountByBill).reduce((sum, due) => sum + due, 0);

        // Sort finalResult by date in descending order
        finalResult.sort((a, b) => new Date(b.date) - new Date(a.date));

        return {
            finalResult,
            totalAmount,
            totalPaidAmount,
            totalDueAmount,
            totalRecord: finalResult?.length,
            message: "Bill data retrieved successfully.",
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


async function fileCreatedOrNot(date, startDate, endDate, fileCreate, page, limit, searchQuery) {
    try {
        let query = {}; // Default query to retrieve all records

        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setUTCHours(0, 0, 0, 0));
            const end = new Date(new Date(endDate).setUTCHours(23, 59, 59, 999));
            query.createdAt = { $gte: start, $lt: end };
        } else if (date) {
            const d = new Date(date);
            query.createdAt = {
                $gte: new Date(d.setUTCHours(0, 0, 0, 0)),
                $lt: new Date(d.setUTCHours(23, 59, 59, 999))
            };
        }

        const matchStage = [{ $match: query }];

        const lookupStage = [
            {
                $lookup: {
                    from: "appointments",
                    localField: "_id",
                    foreignField: "patientId",
                    as: "patientDetail"
                }
            },
            {
                $unwind: {
                    path: "$patientDetail",
                    preserveNullAndEmptyArrays: true
                }
            }
        ];

        let matchCondition = [];
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            matchCondition.push({
                $or: [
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
                ]
            });
        }

        const groupStage = fileCreate === "true"
            ? [
                { $match: { "patientDetail.status": "confirm" } },
                {
                    $group: {
                        _id: "$_id",
                        patient: { $first: "$$ROOT" }
                    }
                },
                { $replaceRoot: { newRoot: "$patient" } }
            ]
            : [
                {
                    $group: {
                        _id: "$_id",
                        patient: { $first: "$$ROOT" },
                        hasConfirmed: {
                            $sum: {
                                $cond: [{ $eq: ["$patientDetail.status", "confirm"] }, 1, 0],
                            }
                        },
                        totalPending: {
                            $sum: {
                                $cond: [{ $eq: ["$patientDetail.status", "pending"] }, 1, 0],
                            }
                        }
                    }
                },
                {
                    $match: {
                        hasConfirmed: { $eq: 0 },
                        totalPending: { $gte: 1 },
                    }
                },
                { $replaceRoot: { newRoot: "$patient" } }
            ];

        // Apply search filter after grouping (since patient info is inside grouped doc)
        const searchMatchStage = matchCondition.length > 0 ? [{ $match: { $and: matchCondition } }] : [];

        const skip = (page - 1) * limit;

        const aggregationPipeline = [
            ...matchStage,
            ...lookupStage,
            ...groupStage,
            ...searchMatchStage,
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit }
        ];

        const countPipeline = [
            ...matchStage,
            ...lookupStage,
            ...groupStage,
            ...searchMatchStage,
            { $count: "total" }
        ];

        const [result, countResult] = await Promise.all([
            patientModel.aggregate(aggregationPipeline),
            patientModel.aggregate(countPipeline)
        ]);

        const totalRecord = countResult[0]?.total || 0;

        return {
            result,
            totalRecord,
            currentPage: page,
            totalPages: Math.ceil(totalRecord / limit),
            message: fileCreate === "true"
                ? "File created record retrieved successfully."
                : "File not created record retrieved successfully.",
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

// =========== file created or not export ==========
async function fileCreatedOrNotExports(date, startDate, endDate, fileCreate, searchQuery) {
    try {
        let query = {};

        if (startDate && endDate) {
            const start = new Date(new Date(startDate).setUTCHours(0, 0, 0, 0));
            const end = new Date(new Date(endDate).setUTCHours(23, 59, 59, 999));
            query.createdAt = { $gte: start, $lt: end };
        } else if (date) {
            const d = new Date(date);
            query.createdAt = {
                $gte: new Date(d.setUTCHours(0, 0, 0, 0)),
                $lt: new Date(d.setUTCHours(23, 59, 59, 999))
            };
        }

        const matchStage = [{ $match: query }];

        const lookupStage = [
            {
                $lookup: {
                    from: "appointments",
                    localField: "_id",
                    foreignField: "patientId",
                    as: "patientDetail"
                }
            },
            {
                $unwind: {
                    path: "$patientDetail",
                    preserveNullAndEmptyArrays: true
                }
            }
        ];

        let matchCondition = [];
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            matchCondition.push({
                $or: [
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
                ]
            });
        }

        const groupStage = fileCreate === "true"
            ? [
                { $match: { "patientDetail.status": "confirm" } },
                {
                    $group: {
                        _id: "$_id",
                        patient: { $first: "$$ROOT" }
                    }
                },
                { $replaceRoot: { newRoot: "$patient" } }
            ]
            : [
                {
                    $group: {
                        _id: "$_id",
                        patient: { $first: "$$ROOT" },
                        hasConfirmed: {
                            $sum: {
                                $cond: [{ $eq: ["$patientDetail.status", "confirm"] }, 1, 0],
                            }
                        },
                        totalPending: {
                            $sum: {
                                $cond: [{ $eq: ["$patientDetail.status", "pending"] }, 1, 0],
                            }
                        }
                    }
                },
                {
                    $match: {
                        hasConfirmed: { $eq: 0 },
                        totalPending: { $gte: 1 },
                    }
                },
                { $replaceRoot: { newRoot: "$patient" } }
            ];

        const searchMatchStage = matchCondition.length > 0 ? [{ $match: { $and: matchCondition } }] : [];

        const aggregationPipeline = [
            ...matchStage,
            ...lookupStage,
            ...groupStage,
            ...searchMatchStage,
            { $sort: { createdAt: -1 } }
        ];

        const result = await patientModel.aggregate(aggregationPipeline);

        return {
            result,
            totalRecord: result?.length,
            message: fileCreate === "true"
                ? "File created record retrieved successfully."
                : "File not created record retrieved successfully.",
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



// async function getDueAmountPatientData(date, startDate, endDate, type,page,limit,searchQuery) {
//     try {
//         let query = {}; // Default query to retrieve all records
//         let startOfDay;
//         let endOfDay;

//         if (startDate !== undefined && endDate !== undefined) {
//             const filterDateStart = new Date(startDate);
//             const filterDateEnd = new Date(endDate);

//             startOfDay = new Date(filterDateStart.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDateEnd.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         } else if (date !== undefined) {
//             const filterDate = new Date(date);
//             startOfDay = new Date(filterDate.setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(filterDate.setUTCHours(23, 59, 59, 999));

//             query = {
//                 "history.paymentDate": {
//                     $gte: startOfDay,
//                     $lt: endOfDay
//                 }
//             };
//         }

//         const result = await finalbillingModel.aggregate([
//             { $match: query },
//             {
//                 $project: {
//                     billIds: 1,
//                     patientId: 1,
//                     totalAmount: 1,
//                     paidAmount: 1,
//                     history: {
//                         $filter: {
//                             input: "$history",
//                             as: "historyItem",
//                             cond: {
//                                 $and: [
//                                     { $gte: ["$$historyItem.paymentDate", startOfDay || new Date(0)] },
//                                     { $lt: ["$$historyItem.paymentDate", endOfDay || new Date()] }
//                                 ]
//                             }
//                         }
//                     }
//                 }
//             },
//             {
//                 $match: {
//                     $expr: { $ne: ["$totalAmount", "$paidAmount"] } // Exclude records where totalAmount equals paidAmount
//                 }
//             },
//             {
//                 $lookup: {
//                     from: "consultantbillings",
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
//             ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
//         ]).sort({ createdAt: -1 })

//         const authIds = result.map(element => element.billingDetails?.billGenerateBy).filter(Boolean);
//         const authData = await AuthModel.find({ _id: { $in: authIds } });

//         if (!result || result.length === 0) {
//             return {
//                 finalResult: [],
//                 totalAmount: 0,
//                 totalPaidAmount: 0,
//                 totalDueAmount: 0,
//                 totalRecord: 0,
//                 message: "No data found.",
//                 success: true,
//                 status: 200,
//             };
//         }

//         const billMap = new Map();
//         let totalAmount = 0;
//         let totalPaidAmount = 0;
//         let totalDueAmount = 0;

//         for (const element of result) {
//             if (!element) continue;

//             const findPatient = await patientModel.findOne({ _id: new mongoose.Types.ObjectId(element.patientId) });
//             const findBill = element.billingDetails;
//             if (!findPatient || !findBill) continue;

//             // Find the authName based on billGenerateBy
//             const billGenerateBy = findBill?.billGenerateBy;
//             const authInfo = authData.find(auth => auth._id.toString() === billGenerateBy?.toString());
//             const authName = authInfo ? authInfo.name : 'Unknown';

//             // Ensure history exists and is an array, default to an empty array if not
//             const historyArray = Array.isArray(element.history) ? element.history : [];

//             // Sum up all amounts in the history to calculate the total paid amount
//             const totalPaidFromHistory = historyArray.reduce((sum, historyItem) => sum + parseInt(historyItem.amount || 0), 0);
//             const currentDueAmount = element.totalAmount - totalPaidFromHistory;

//             if (currentDueAmount > 0) {
//                 billMap.set(findBill?.billNumber, {
//                     date: historyArray[historyArray.length - 1]?.paymentDate, // Safely access paymentDate
//                     billNo: findBill?.billNumber,
//                     name: `${findPatient?.firstName} ${findPatient?.lastName}`,
//                     phoneNumber: findPatient?.phoneNumber,
//                     serviceName: findBill?.serviceName,
//                     packageName: findBill?.packageName,
//                     billType: findBill?.type,
//                     totalAmount: element.totalAmount,
//                     paidAmount: totalPaidFromHistory,
//                     dueAmount: currentDueAmount,
//                     branch: findPatient?.branch,
//                     billGenerateBy: authName // Add auth name here
//                 });
//             }
//         }

//         const finalResult = Array.from(billMap.values());

//         // Sort finalResult by date in descending order
//         finalResult.sort((a, b) => new Date(b.date) - new Date(a.date));

//         // Calculate totals based on the final result
//         totalAmount = finalResult.reduce((sum, item) => sum + parseInt(item.totalAmount, 10), 0); // Parse totalAmount as integer
//         totalPaidAmount = finalResult.reduce((sum, item) => sum + parseInt(item.paidAmount, 10), 0); // Parse paidAmount as integer
//         totalDueAmount = finalResult.reduce((sum, item) => sum + parseInt(item.dueAmount, 10), 0); // Parse dueAmount as integer

//         return {
//             finalResult,
//             totalAmount,
//             totalPaidAmount,
//             totalDueAmount,
//             totalRecord: finalResult.length,
//             message: finalResult.length > 0 ? "Bill data retrieved successfully." : "No data found.",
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

// async function getDueAmountPatientData(date, startDate, endDate, type, page, limit, searchQuery) {
//     try {
//         let query = {};
//         let startOfDay, endOfDay;

//         if (startDate && endDate) {
//             startOfDay = new Date(new Date(startDate).setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(new Date(endDate).setUTCHours(23, 59, 59, 999));
//             query["history.paymentDate"] = { $gte: startOfDay, $lt: endOfDay };
//         } else if (date) {
//             startOfDay = new Date(new Date(date).setUTCHours(0, 0, 0, 0));
//             endOfDay = new Date(new Date(date).setUTCHours(23, 59, 59, 999));
//             query["history.paymentDate"] = { $gte: startOfDay, $lt: endOfDay };
//         }

//         const searchConditions = [];
//         if (searchQuery) {
//             const regex = new RegExp(searchQuery, 'i');
//             searchConditions.push(
//                 { "billingDetails.billNumber": regex },
//                 { "patient.firstName": regex },
//                 { "patient.lastName": regex },
//                 { "patient.phoneNumber": regex }
//             );
//         }

//         const result = await finalbillingModel.aggregate([
//             { $match: query },
//             {
//                 $lookup: {
//                     from: "consultantbillings",
//                     localField: "billIds",
//                     foreignField: "_id",
//                     as: "billingDetails"
//                 }
//             },
//             { $unwind: { path: "$billingDetails", preserveNullAndEmptyArrays: true } },
//             {
//                 $lookup: {
//                     from: "patients",
//                     localField: "patientId",
//                     foreignField: "_id",
//                     as: "patient"
//                 }
//             },
//             { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
//             { $match: { $expr: { $ne: ["$totalAmount", "$paidAmount"] } } },
//             ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
//             ...(searchConditions.length ? [{ $match: { $or: searchConditions } }] : []),
//             {
//                 $project: {
//                     billNo: "$billingDetails.billNumber",
//                     patientName: { $concat: ["$patient.firstName", " ", "$patient.lastName"] },
//                     phoneNumber: "$patient.phoneNumber",
//                     serviceName: "$billingDetails.serviceName",
//                     packageName: "$billingDetails.packageName",
//                     billType: "$billingDetails.type",
//                     totalAmount: { $toDouble: "$totalAmount" },
//                     paidAmount: { $toDouble: "$paidAmount" },
//                     dueAmount: { $subtract: [{ $toDouble: "$totalAmount" }, { $toDouble: "$paidAmount" }] },
//                     branch: "$patient.branch",
//                     createdAt: "$createdAt"
//                 }
//             },
//             { $sort: { createdAt: -1 } },
//             { $skip: (page - 1) * limit },
//             { $limit: limit }
//         ]);

//         const totalRecords = await finalbillingModel.aggregate([
//             { $match: query },
//             {
//                 $lookup: {
//                     from: "consultantbillings",
//                     localField: "billIds",
//                     foreignField: "_id",
//                     as: "billingDetails"
//                 }
//             },
//             { $unwind: { path: "$billingDetails", preserveNullAndEmptyArrays: true } },
//             {
//                 $lookup: {
//                     from: "patients",
//                     localField: "patientId",
//                     foreignField: "_id",
//                     as: "patient"
//                 }
//             },
//             { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
//             { $match: { $expr: { $ne: ["$totalAmount", "$paidAmount"] } } }, // Ensures only dueAmount records are counted
//             { $count: "totalCount" }
//         ]);

//         const totalDueRecords = totalRecords.length > 0 ? totalRecords[0].totalCount : 0;


//         return {
//             finalResult: result,
//             totalAmount: result.reduce((sum, item) => sum + item.totalAmount, 0),
//             totalPaidAmount: result.reduce((sum, item) => sum + item.paidAmount, 0),
//             totalDueAmount: result.reduce((sum, item) => sum + item.dueAmount, 0),
//             totalRecord: totalDueRecords, // Now it correctly counts only dueAmount records
//             message: result.length > 0 ? "Bill data retrieved successfully." : "No data found.",
//             success: true,
//             status: 200,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return { message: "Internal Server Error", success: false, status: 500 };
//     }
// }

async function getDueAmountPatientData(date, startDate, endDate, type, page, limit, searchQuery) {
    try {
        const startOfDay = date ? new Date(new Date(date).setUTCHours(0, 0, 0, 0)) : null;
        const endOfDay = date ? new Date(new Date(date).setUTCHours(23, 59, 59, 999)) : null;

        const startDateUTC = startDate ? new Date(new Date(startDate).setUTCHours(0, 0, 0, 0)) : null;
        const endDateUTC = endDate ? new Date(new Date(endDate).setUTCHours(23, 59, 59, 999)) : null;

        const searchConditions = [];
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            searchConditions.push(
                { "billingDetails.billNumber": regex },
                { "patient.firstName": regex },
                { "patient.lastName": regex },
                { "patient.phoneNumber": regex }
            );
        }

        const dateFilter = {};
        if (startDateUTC && endDateUTC) {
            dateFilter.start = startDateUTC;
            dateFilter.end = endDateUTC;
        } else if (startOfDay && endOfDay) {
            dateFilter.start = startOfDay;
            dateFilter.end = endOfDay;
        }

        const basePipeline = [
            {
                $lookup: {
                    from: "consultantbillings",
                    localField: "billIds",
                    foreignField: "_id",
                    as: "billingDetails"
                }
            },
            { $unwind: { path: "$billingDetails", preserveNullAndEmptyArrays: true } },
            ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
            {
                $lookup: {
                    from: "auths",
                    localField: "billingDetails.billGenerateBy",
                    foreignField: "_id",
                    as: "authData"
                }
            },
            { $unwind: { path: "$authData", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "patients",
                    localField: "patientId",
                    foreignField: "_id",
                    as: "patient"
                }
            },
            { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
            {
                $addFields: {
                    totalAmount: { $toDouble: "$totalAmount" },
                    paidAmount: { $toDouble: "$paidAmount" },
                    dueAmount: { $subtract: [{ $toDouble: "$totalAmount" }, { $toDouble: "$paidAmount" }] },
                    latestPaymentDate: {
                        $let: {
                            vars: {
                                sortedHistory: {
                                    $reverseArray: {
                                        $sortArray: {
                                            input: "$history",
                                            sortBy: { paymentDate: 1 }
                                        }
                                    }
                                }
                            },
                            in: { $arrayElemAt: ["$$sortedHistory.paymentDate", 0] }
                        }
                    }
                }
            },
            { $match: { dueAmount: { $gt: 0 } } },
            ...(searchConditions.length ? [{ $match: { $or: searchConditions } }] : []),
            ...(dateFilter.start && dateFilter.end
                ? [{ $match: { latestPaymentDate: { $gte: dateFilter.start, $lte: dateFilter.end } } }]
                : []),
            {
                $addFields: {
                    name: { $concat: ["$patient.firstName", " ", "$patient.lastName"] },
                    authName: "$authData.name",
                    date: "$latestPaymentDate"
                }
            },
            {
                $project: {
                    billNo: "$billingDetails.billNumber",
                    name: 1,
                    phoneNumber: "$patient.phoneNumber",
                    serviceName: "$billingDetails.serviceName",
                    packageName: "$billingDetails.packageName",
                    billType: "$billingDetails.type",
                    totalAmount: 1,
                    paidAmount: 1,
                    dueAmount: 1,
                    branch: "$patient.branch",
                    billGenerateBy: "$authName",
                    date: 1
                }
            }
        ];

        // 1. Paginated Result
        const result = await finalbillingModel.aggregate([
            ...basePipeline,
            { $sort: { date: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit }
        ]);

        // 2. Count
        const totalRecords = await finalbillingModel.aggregate([
            ...basePipeline,
            { $count: "totalCount" }
        ]);

        // 3. Totals
        const totalAmounts = await finalbillingModel.aggregate([
            ...basePipeline,
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: "$totalAmount" },
                    totalPaidAmount: { $sum: "$paidAmount" },
                    totalDueAmount: { $sum: "$dueAmount" }
                }
            }
        ]);

        const totalCount = totalRecords.length ? totalRecords[0].totalCount : 0;
        const finalTotals = totalAmounts[0] || { totalAmount: 0, totalPaidAmount: 0, totalDueAmount: 0 };

        return {
            finalResult: result,
            totalAmount: finalTotals.totalAmount,
            totalPaidAmount: finalTotals.totalPaidAmount,
            totalDueAmount: finalTotals.totalDueAmount,
            totalRecord: totalCount,
            message: result.length > 0 ? "Bill data retrieved successfully." : "No data found.",
            success: true,
            status: 200
        };
    } catch (error) {
        console.error("Error:", error);
        return { message: "Internal Server Error", success: false, status: 500 };
    }
}


// ========== get Due paymentreport export ===============
async function getDueAmountPatientDataExport(date, startDate, endDate, type, searchQuery) {
    try {
        const startOfDay = date ? new Date(new Date(date).setUTCHours(0, 0, 0, 0)) : null;
        const endOfDay = date ? new Date(new Date(date).setUTCHours(23, 59, 59, 999)) : null;

        const startDateUTC = startDate ? new Date(new Date(startDate).setUTCHours(0, 0, 0, 0)) : null;
        const endDateUTC = endDate ? new Date(new Date(endDate).setUTCHours(23, 59, 59, 999)) : null;

        const dateFilter = {};
        if (startDateUTC && endDateUTC) {
            dateFilter.start = startDateUTC;
            dateFilter.end = endDateUTC;
        } else if (startOfDay && endOfDay) {
            dateFilter.start = startOfDay;
            dateFilter.end = endOfDay;
        }

        const searchConditions = [];
        if (searchQuery) {
            const regex = new RegExp(searchQuery, 'i');
            searchConditions.push(
                { "billingDetails.billNumber": regex },
                { "patient.firstName": regex },
                { "patient.lastName": regex },
                { "patient.phoneNumber": regex }
            );
        }

        const result = await finalbillingModel.aggregate([
            {
                $lookup: {
                    from: "consultantbillings",
                    localField: "billIds",
                    foreignField: "_id",
                    as: "billingDetails"
                }
            },
            { $unwind: { path: "$billingDetails", preserveNullAndEmptyArrays: true } },
            ...(type ? [{ $match: { "billingDetails.type": type } }] : []),
            {
                $lookup: {
                    from: "auths",
                    localField: "billingDetails.billGenerateBy",
                    foreignField: "_id",
                    as: "authData"
                }
            },
            { $unwind: { path: "$authData", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "patients",
                    localField: "patientId",
                    foreignField: "_id",
                    as: "patient"
                }
            },
            { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
            {
                $addFields: {
                    totalAmount: { $toDouble: "$totalAmount" },
                    paidAmount: { $toDouble: "$paidAmount" },
                    dueAmount: { $subtract: [{ $toDouble: "$totalAmount" }, { $toDouble: "$paidAmount" }] },
                    latestPaymentDate: {
                        $let: {
                            vars: {
                                sortedHistory: {
                                    $reverseArray: {
                                        $sortArray: {
                                            input: "$history",
                                            sortBy: { paymentDate: 1 }
                                        }
                                    }
                                }
                            },
                            in: { $arrayElemAt: ["$$sortedHistory.paymentDate", 0] }
                        }
                    }
                }
            },
            { $match: { dueAmount: { $gt: 0 } } },
            ...(searchConditions.length ? [{ $match: { $or: searchConditions } }] : []),
            ...(dateFilter.start && dateFilter.end
                ? [{ $match: { latestPaymentDate: { $gte: dateFilter.start, $lte: dateFilter.end } } }]
                : []),
            {
                $addFields: {
                    name: { $concat: ["$patient.firstName", " ", "$patient.lastName"] },
                    authName: "$authData.name",
                    date: "$latestPaymentDate"
                }
            },
            {
                $project: {
                    billNo: "$billingDetails.billNumber",
                    name: 1,
                    phoneNumber: "$patient.phoneNumber",
                    serviceName: "$billingDetails.serviceName",
                    packageName: "$billingDetails.packageName",
                    billType: "$billingDetails.type",
                    totalAmount: 1,
                    paidAmount: 1,
                    dueAmount: 1,
                    branch: "$patient.branch",
                    billGenerateBy: "$authName",
                    date: 1
                }
            },
            { $sort: { date: -1 } }
        ]);

        const totalAmount = result.reduce((sum, item) => sum + item.totalAmount, 0);
        const totalPaidAmount = result.reduce((sum, item) => sum + item.paidAmount, 0);
        const totalDueAmount = result.reduce((sum, item) => sum + item.dueAmount, 0);

        return {
            finalResult: result,
            totalAmount,
            totalPaidAmount,
            totalDueAmount,
            totalRecord: result.length,
            message: result.length > 0 ? "Bill data retrieved successfully." : "No data found.",
            success: true,
            status: 200
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500
        };
    }
}



async function getHistoryDataFromBillNumber(billNumber) {
    try {
        const consultantBillInfoInfo = await consultantBillingModel.findOne({ billNumber });
        if (!consultantBillInfoInfo) {
            return {
                message: "Bill not found.",
                success: false,
                status: 404,
            };
        }
        const finalBillData = await finalbillingModel.find({ billIds: consultantBillInfoInfo._id });
        if (!finalBillData) {
            return {
                message: "Final Bill not found.",
                success: false,
                status: 404,
            };
        }
        return {
            history: finalBillData,
            message: "History data retrieved successfully.",
            success: true,
            status: 200,
        }

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

module.exports = {
    addConsultantBilling,
    getAllConsultantBillings,
    getConsultantBillingById,
    updateConsultantBilling,
    deleteConsultantBilling,
    searchConsultantBilling,
    updateSeating,
    getVoucherData,
    printVoucherData,
    getConsultantBillings,
    finalBillSubmit,
    getAllSubmitedConsultantBillings,
    getAllConsultantBillingsByType,
    dueAmountHistory,
    deleteHistoryEntry,
    getPatientdataInBilling,
    searchConsultantBillingWithType,
    getAllConsultantBillingsByBillingId,
    printReciptInfo,
    getprintReciptInfo,
    getPackageServicesData,
    sendOtp,
    deleteFinalBill,
    getPeymentReport,
    // getPeymentReports,
    // getPeymentReportex,
    getPeymentReportExport, //
    fileCreatedOrNot,
    fileCreatedOrNotExports,
    getDueAmountPatientData, //
    getDueAmountPatientDataExport,
    getHistoryDataFromBillNumber,
    getPeymentReportDashboard
};
