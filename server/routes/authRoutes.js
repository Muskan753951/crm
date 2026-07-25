const express = require('express');
const router = express.Router();

const { login, getMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { loginRules } = require('../validations/authValidator');
const { validate } = require('../middleware/validationMiddleware');

// Public login endpoint with validation rules
router.post('/login', loginRules, validate, login);

// Authenticated session state checker endpoint
router.get('/me', protect, getMe);

// Public logout endpoint
router.post('/logout', logout);

module.exports = router;
