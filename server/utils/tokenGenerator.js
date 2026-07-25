const jwt = require('jsonwebtoken');

/**
 * Signs a standard JWT with payload.
 * @param {string} id - The database record ID of the admin.
 * @returns {string} Signed JWT.
 */
const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

module.exports = {
  generateToken
};
