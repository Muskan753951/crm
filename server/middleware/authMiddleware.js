const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

/**
 * Guard middleware that verifies incoming JSON Web Tokens (JWT) for protected routes.
 * Checks for token in HTTP Authorization Header (Bearer Token) and client cookies.
 */
const protect = async (req, res, next) => {
  let token;

  // 1. Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // 2. Check for token in cookies (cookie-parser required)
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // If no token was found, reject access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.'
    });
  }

  try {
    // Verify token signature against JWT_SECRET env key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the admin user corresponding to the token payload
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Authenticated administrator not found.'
      });
    }

    // Attach admin model reference to request chain
    req.admin = admin;
    next();
  } catch (error) {
    console.error(`Token authentication error: ${error.message}`);
    return res.status(401).json({
      success: false,
      message: 'Access denied. Invalid or expired authentication token.'
    });
  }
};

module.exports = {
  protect
};
