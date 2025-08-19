const jwt = require('jsonwebtoken');
const AuthModel = require('../models/auth/authModel');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JSON_PRIVATE_KEY);
    const user = await AuthModel.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user._id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid', error });
  }
};

module.exports = authMiddleware;
