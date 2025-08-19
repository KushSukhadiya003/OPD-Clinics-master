const referralConfig = require('../../models/master/master.referralConfig.model');
const ReceptionistModel = require('../../models/Receptionist/PatientDetailModel');

const createReferralSettings = async (discountPercentage, coins) => {
  try {
    const referral = new referralConfig({ discountPercentage, coins });
    await referral.save();
    return { success: true, data: referral };
  } catch (error) {
    console.log("error", error);
    
    throw new Error('Error creating referral settings', error);
  }
};

const updateReferralSettings = async (id, discountPercentage, coins) => {
  try {
    const referral = await referralConfig.findById(id);
    if (!referral) throw new Error('Referral settings not found');
    const updatedReferral = await referralConfig.findByIdAndUpdate(id, { discountPercentage, coins }, { new: true});
    
    return { success: true, data: updatedReferral };
  } catch (error) {
    console.log("Error", error);
    
    throw new Error('Error updating referral settings');
  }
};

const getReferralSettings = async () => {
  try {
    const referral = await referralConfig.find();
    if (!referral) {
      return { success: false, data: 'Referral Data Not Found!' };  
    }
    return { success: true, data: referral };
  } catch (error) {
    console.log("error", error);
    
    throw new Error('Error fetching referral settings');
  }
};

const deleteReferralSettings = async (id) => {
  try {
    const referral = await referralConfig.findById(id);
    if (!referral) throw new Error('Referral settings not found');
    
    const deletedReferral = await referralConfig.findByIdAndDelete(id);
    return { success: true, message: 'Referral settings deleted successfully' };
  } catch (error) {
    throw new Error('Error deleting referral settings');
  }
};

const getReferralDetail = async () => {
  try {
    // Fetch all users with a referral code
    const referralDetails = await ReceptionistModel.find({ referralCode: { $ne: null } })
      .select('firstName lastName email phoneNumber referralCode');

    const referralData = await Promise.all(
      referralDetails.map(async (referrer) => {
        
        // Find persons who used this referral code
        const referredUsers = await ReceptionistModel.find({ referredBy: referrer._id })
          .select('firstName lastName email phoneNumber');
        
        return {
          referrer: {
            name: `${referrer.firstName} ${referrer.lastName}`,
            email: referrer.email,
            phoneNumber: referrer.phoneNumber,
            referralCode: referrer.referralCode,
          },
          referredUsers: referredUsers.map((user) => ({
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phoneNumber: user.phoneNumber,
          })),
        };
      })
    );

    return referralData;
  } catch (error) {
    console.error(error);
    throw new Error('Error fetching referral details');
  }
};


module.exports = {
  createReferralSettings,
  updateReferralSettings,
  getReferralSettings,
  deleteReferralSettings,
  getReferralDetail
};
