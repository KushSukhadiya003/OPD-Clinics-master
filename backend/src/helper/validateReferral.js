const validateReferralData = (discountPercentage, coins) => {
    if (discountPercentage < 0 || discountPercentage > 100) {
      throw new Error('Discount percentage must be between 0 and 100');
    }
  
    if (coins < 0) {
      throw new Error('Coins cannot be less than 0');
    }
  };
  
  module.exports = {
    validateReferralData,
  };
  