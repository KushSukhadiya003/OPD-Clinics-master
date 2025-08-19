const referralConfigService = require('../../services/master/master.referralconfig.service');

const createReferral = async (req, res) => {
  try {
    const { discountPercentage, coins } = req.body;
    const response = await referralConfigService.createReferralSettings(discountPercentage, coins);
    return res.status(201).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const { discountPercentage, coins } = req.body;
    const response = await referralConfigService.updateReferralSettings(id, discountPercentage, coins);
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getReferral = async (req, res) => {
  try {
    const response = await referralConfigService.getReferralSettings();
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await referralConfigService.deleteReferralSettings(id);
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getReferralDetail = async (req, res) => {
  try {
    
    const response = await referralConfigService.getReferralDetail();
    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

module.exports = {
  createReferral,
  updateReferral,
  getReferral,
  deleteReferral,
  getReferralDetail
};
