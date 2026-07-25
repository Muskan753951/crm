const Admin = require('../models/Admin');
const { generateToken } = require('../utils/tokenGenerator');

/**
 * @desc    Authenticate admin user, generate JWT token, set cookie, and return profile details
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // 1. Fetch user by email
    const admin = await Admin.findOne({ email });
    if (!admin) {
      res.status(401);
      throw new Error('Invalid email or password credentials');
    }

    // 2. Check password matches hash using schema method
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password credentials');
    }

    // 3. Generate token
    const token = generateToken(admin._id);

    // 4. Set HttpOnly Cookie for secure cross-site safety
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 Hours in milliseconds
    };

    res.cookie('token', token, cookieOptions);

    // 5. Send response payload
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        email: admin.email
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently logged in admin details
 * @route   GET /api/auth/me
 * @access  Private (Authenticated Admin)
 */
const getMe = async (req, res, next) => {
  try {
    // req.admin is attached by protect middleware
    res.status(200).json({
      success: true,
      admin: {
        id: req.admin._id,
        email: req.admin.email
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out admin, invalidate HTTP cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = async (req, res, next) => {
  try {
    // Overwrite the cookie token with expired timing
    res.cookie('token', '', {
      httpOnly: true,
      expires: new Date(0),
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  logout
};
