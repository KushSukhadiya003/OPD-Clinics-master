const voucherModel = require('../../models/Billing/voucher');
const ConsultantBillingService = require('../../services/Billing/consultant');
const { ADMIN_MAIL } = process.env;

// =========== Add Consultant Billing ===========
exports.addConsultantBilling = async (req, res) => {
    const {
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
        filechargeDiscount,
        filechargeDiscountRs,
        consultationDiscount,
        consultationDiscountRs,
        serviceTotal,
        date,
        remark,
        discountAmount,
        cDiscount,
        charges,
    } = req.body;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Token is required', success: false });
    }
    try {
        // Validate required fields
        const errors = [];

        if (!patientId || !type || !date) {
            errors.push('patientId, type, and date are required.');
        }

        if (type === 'SERVICE') {
            if (!serviceData || !Array.isArray(serviceData) || serviceData.length === 0) {
                errors.push('serviceData must be a non-empty array for SERVICE type.');
            } else {
                for (const service of serviceData) {
                    console.log('service', service)
                    if (!service.serviceName || !service.serviceRate || !service.serviceQty || !service.grossAmount || !service.serviceTotal) {
                        errors.push(`Invalid service data: ${JSON.stringify(service)}`);
                    }
                }
            }
        } else if (type === 'PACKAGE') {
            if (!packageName || !packageServices || !Array.isArray(packageServices) || packageServices.length === 0) {
                errors.push('packageName and packageServices are required for PACKAGE type.');
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                errors,
            });
        }

        const result = await ConsultantBillingService.addConsultantBilling(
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
        );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Internal Server Error',
            success: false,
        });
    }
};

// =========== Get All Consultant Billings ===========
exports.getAllConsultantBillings = async (req, res) => {
    try {
        const patientId = req.params.id

        const result = await ConsultantBillingService.getAllConsultantBillings(patientId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Consultant Billings Isenabled ==========
exports.getAllSubmitedConsultantBillings = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const patientId = req.params.id;
        const date = req.query.filterDate;

        const result = await ConsultantBillingService.getAllSubmitedConsultantBillings(patientId, page, limit, date);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Consultant Billings By Type ==========
exports.getAllConsultantBillingsByType = async (req, res) => {
    try {
        // const page = parseInt(req.query.page, 10) || 1;
        // const limit = parseInt(req.query.limit, 10) || 10;
        const byType = req.query.type;
        const patientId = req.params.id;

        // const result = await ConsultantBillingService.getAllConsultantBillingsByType(patientId, page, limit, byType);
        const result = await ConsultantBillingService.getAllConsultantBillingsByType(patientId, byType);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Get Consultant Billing By Id ===========
exports.getConsultantBillingById = async (req, res) => {
    try {
        const billingId = req.params.id;
        const result = await ConsultantBillingService.getConsultantBillingById(billingId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Update Consultant Billing ===========
exports.updateConsultantBilling = async (req, res) => {
    const {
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
        consultationDiscountRs
    } = req.body;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

    if (!token) {
        return res.status(401).json({ message: 'Token is required', success: false });
    }
    try {
        // Validate required fields
        const errors = [];

        if (!billingId) {
            errors.push('Billing ID is required.');
        }
        if (!type) {
            errors.push('Type is required.');
        }
        if (!date) {
            errors.push('Date is required.');
        }

        if (type === 'SERVICE') {
            if (!serviceData || !Array.isArray(serviceData) || serviceData.length === 0) {
                errors.push('Service data must be a non-empty array for SERVICE type.');
            } else {
                serviceData.forEach((service, index) => {
                    if (!service.serviceType) {
                        errors.push(`Service ${index + 1}: Service type is required.`);
                    }
                    if (!service.serviceName) {
                        errors.push(`Service ${index + 1}: Service name is required.`);
                    }
                    if (!service.serviceRate || isNaN(service.serviceRate) || parseFloat(service.serviceRate) <= 0) {
                        errors.push(`Service ${index + 1}: Valid service rate is required.`);
                    }
                    if (!service.serviceQty || !Number.isInteger(service.serviceQty) || service.serviceQty <= 0) {
                        errors.push(`Service ${index + 1}: Valid service quantity is required.`);
                    }
                    if (!service.serviceGst || isNaN(service.serviceGst)) {
                        errors.push(`Service ${index + 1}: Valid GST percentage is required.`);
                    }
                    if (!service.serviceTotal || isNaN(service.serviceTotal) || parseFloat(service.serviceTotal) <= 0) {
                        errors.push(`Service ${index + 1}: Valid service total is required.`);
                    }
                });
            }
            if (!totalAmount || isNaN(totalAmount) || parseFloat(totalAmount) <= 0) {
                errors.push('Total amount is required and must be greater than zero.');
            }
        } else if (type === 'PACKAGE') {
            if (!packageName || !packageServices || !Array.isArray(packageServices) || packageServices.length === 0) {
                errors.push('Package name and package services are required for PACKAGE type.');
            }
        } else if (type === 'FILECHARGE' || type === 'CONSULTANT') {
            if (!doctorName) {
                errors.push('Doctor name is required for FILECHARGE or CONSULTANT type.');
            }
            if (!totalAmount || isNaN(totalAmount) || parseFloat(totalAmount) <= 0) {
                errors.push('Total amount is required and must be greater than zero.');
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                errors,
            });
        }

        const result = await ConsultantBillingService.updateConsultantBilling(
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
        );
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Controller Error:', error);
        return res.status(500).json({
            message: 'Internal Server Error',
            success: false,
        });
    }
};
// =========== Delete Consultant Billing ===========
exports.deleteConsultantBilling = async (req, res) => {
    const billingId = req.params.id;

    try {
        const result = await ConsultantBillingService.deleteConsultantBilling(billingId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Search Consultant Billing ===========
exports.searchConsultantBilling = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await ConsultantBillingService.searchConsultantBilling(searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======== voucer genrate =======
// exports.updateSeating = async (req, res) => {
//     const { patientId, billId, serviceId, voucerRemark } = req.body;

//     try {
//         const result = await ConsultantBillingService.updateSeating(patientId, billId, serviceId, voucerRemark);
//         return res.status(result.status).json(result);
//     } catch (error) {
//         console.error(error);
//         return res.status(500).json({
//             message: "Internal Server Error",
//             success: false,
//         });
//     }
// };
exports.updateSeating = async (req, res) => {
    const { patientId, billData, voucerRemark } = req.body;

    try {
        const result = await ConsultantBillingService.updateSeating(patientId, billData, voucerRemark);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getVoucherData = async (req, res) => {
    const { patientId, billId, serviceId } = req.query
    try {
        console.log("patientId, billId, serviceId", patientId, billId, serviceId);

        const result = await ConsultantBillingService.getVoucherData(patientId, billId, serviceId)

        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
}
// exports.getVoucherData = async (req, res) => {
//     const { patientId, billData, voucerRemark } = req.body;
//     try {
//         const result = await ConsultantBillingService.getVoucherData(patientId, billId, serviceId)

//         return res.status(200).json(result)
//     } catch (error) {
//         return res.status(500).json({
//             code: 500,
//             message: "Internal Server Error",
//             success: false
//         })
//     }
// }

exports.printVoucherData = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const voucherId = req.params.voucherId;
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const result = await ConsultantBillingService.printVoucherData(patientId, voucherId, token);
        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
}

exports.getConsultantBillings = async (req, res) => {
    try {
        const { billId, serviceId } = req.query

        const result = await ConsultantBillingService.getConsultantBillings(billId, serviceId)
        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
}

exports.finalBillSubmit = async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

    if (!token) {
        return res.status(401).json({ message: "Token is required", success: false });
    }
    try {
        const result = await ConsultantBillingService.finalBillSubmit(req.body, token)
        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
}

exports.requestDeleteOtp = async (req, res) => {
    const { billId } = req.body;

    try {
        if (!billId) {
            return res.status(400).json({
                success: false,
                message: "Bill ID is required!"
            });
        }

        // Send OTP
        await ConsultantBillingService.sendOtp(billId);

        return res.status(200).json({
            success: true,
            message: "OTP sent to admin's email!"
        });
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Controller to delete final billing record after OTP verification
exports.deleteBillingRecord = async (req, res) => {
    const { billId, enteredOtp } = req.body;

    try {
        const response = await ConsultantBillingService.deleteFinalBill(billId, enteredOtp);
        return res.status(response.code).json(response);
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

exports.dueAmountHistory = async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

    if (!token) {
        return res.status(401).json({ message: "Token is required", success: false });
    }
    try {
        const billId = req.params.billId;
        const { amount, paymentDate, paymentMethod } = req.body;
        console.log("amount, paymentDate, paymentMethod", amount, paymentDate, paymentMethod);

        const result = await ConsultantBillingService.dueAmountHistory(billId, token, { amount, paymentDate, paymentMethod });
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
}

exports.deleteHistoryEntry = async (req, res) => {
    try {
        const billId = req.params.billId;
        const { historyId } = req.body;
        const result = await ConsultantBillingService.deleteHistoryEntry(billId, historyId);
        return res.status(result.code).json(result);
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        })
    }
};

// exports.updateHistoryEntry = async (req, res) => {
//     try {
//         const billId = req.params.billId;
//         const {historyId, amount, paymentDate } = req.body;
//         const result = await ConsultantBillingService.updateHistoryEntry(billId, historyId, { amount, paymentDate });
//         return res.status(result.code).json(result);
//     } catch (error) {
//         return res.status(500).json({
//             code: 500,
//             message: "Internal Server Error",
//             success: false
//         });
//     }
// };

exports.getPatientdataInBilling = async (req, res) => {
    try {
        const billId = req.params.billId;
        const { serviceId } = req.body;
        const result = await ConsultantBillingService.getPatientdataInBilling(billId, serviceId);
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: "Internal Server Error",
            success: false
        });
    }
}


exports.searchConsultantBillingWithType = async (req, res) => {
    try {
        // const page = parseInt(req.query.page, 10) || 1;
        // const limit = parseInt(req.query.limit, 10) || 10;
        const patientId = req.params.patientId;
        const searchQuery = req.query.search || '';

        const result = await ConsultantBillingService.searchConsultantBillingWithType(searchQuery, patientId);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getAllConsultantBillingsByBillingId = async (req, res) => {
    try {
        // const page = parseInt(req.query.page, 10) || 1;
        // const limit = parseInt(req.query.limit, 10) || 10;
        const { billingId } = req.body;
        const patientId = req.params.id;
        // const result = await ConsultantBillingService.getAllConsultantBillingsByType(patientId, page, limit, byType);
        const result = await ConsultantBillingService.getAllConsultantBillingsByBillingId(patientId, billingId);

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.printReciptInfo = async (req, res) => {
    try {
        const { billingId, historyId } = req.body;
        const patientId = req.params.id;
        const result = await ConsultantBillingService.printReciptInfo(patientId, billingId, historyId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getprintReciptInfo = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const billingId = req.params.billingId;
        const appointmentId = req.params.appointmentId;
        // const historyId = req.params.historyId;
        // const auth = req.user;
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const result = await ConsultantBillingService.getprintReciptInfo(patientId, billingId, token, appointmentId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getPackageServicesData = async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const result = await ConsultantBillingService.getPackageServicesData(patientId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getPeymentReport = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const { date, startDate, endDate, type, paymentType } = req.body;
        const result = await ConsultantBillingService.getPeymentReport(date, startDate, endDate, type, page, limit, paymentType, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

//========== get paymentreport export ===============
exports.getPeymentReportExport = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const { date, startDate, endDate, type, paymentType } = req.body;

        const result = await ConsultantBillingService.getPeymentReportExport(date, startDate, endDate, type, paymentType, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


exports.fileCreatedOrNot = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const { fileCreate, date, startDate, endDate } = req.query;
        const result = await ConsultantBillingService.fileCreatedOrNot(date, startDate, endDate, fileCreate, page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// =========== file created or not export ==========
exports.fileCreatedOrNotExports = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const { fileCreate, date, startDate, endDate } = req.query;

        const result = await ConsultantBillingService.fileCreatedOrNotExports(
            date,
            startDate,
            endDate,
            fileCreate,
            searchQuery
        );

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


exports.getDueAmountPatientData = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const { date, startDate, endDate, type } = req.body;
        const result = await ConsultantBillingService.getDueAmountPatientData(date, startDate, endDate, type, page, limit, searchQuery);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ========== get Due paymentreport export ===============
exports.getDueAmountPatientDataExport = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const { date, startDate, endDate, type } = req.body;

        const result = await ConsultantBillingService.getDueAmountPatientDataExport(
            date, startDate, endDate, type, searchQuery
        );

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


// exports.getDueAmountPatientData = async (req, res) => {
//         try {
//             const page = parseInt(req.query.page, 10) || 1;
//             const limit = parseInt(req.query.limit, 10) || 10;
//             const searchQuery = req.query.search || '';
//             const { date, startDate, endDate, type } = req.body;
//             const result = await ConsultantBillingService.getDueAmountPatientData(date, startDate, endDate, type,page,limit,searchQuery);
//             return res.status(result.status).json(result);
//         } catch (error) {
//             console.error(error);
//             return res.status(500).json({
//                 message: "Internal Server Error",
//                 success: false,
//             });
//         }
//     }

exports.getHistoryDataFromBillNumber = async (req, res) => {
    try {
        const { billNumber } = req.body;
        const result = await ConsultantBillingService.getHistoryDataFromBillNumber(billNumber);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}