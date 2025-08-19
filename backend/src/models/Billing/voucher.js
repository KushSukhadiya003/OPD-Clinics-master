// const mongoose = require('mongoose');

// const voucherSchema = new mongoose.Schema({
//     billId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'billing'
//     },
//     patientId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'auth'
//     },
//     serviceId: {
//        type: mongoose.Schema.Types.ObjectId,
//        ref: 'service'
//     },
//     voucerRemark: {
//         type: String
//     }
// }, { timestamps: true });

// const voucherModel = mongoose.model('packageVoucher', voucherSchema);

// module.exports = voucherModel;
const mongoose = require("mongoose");

const voucherSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    vouchers: [
      {
        billId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "consultantBilling",
          required: true, 
        },
        services: [
          {
            serviceId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Service",
              required: true,
            },
          },
        ],
      },
    ],
    voucerRemark: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const voucherModel = mongoose.model("packageVoucher", voucherSchema);
module.exports = voucherModel;
