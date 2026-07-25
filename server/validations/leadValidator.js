const { body, param } = require('express-validator');

// Validation rules for submitting a lead
const createLeadRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters long')
    .escape(),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('budget')
    .trim()
    .notEmpty().withMessage('Budget is required')
    .escape(),
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Message must be between 10 and 1000 characters long')
    .escape()
];

// Validation rules for status update
const updateStatusRules = [
  param('id')
    .isMongoId().withMessage('Invalid Lead ID format'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required')
    .isIn(['New', 'Contacted', 'Closed']).withMessage('Status must be one of: New, Contacted, Closed')
];

module.exports = {
  createLeadRules,
  updateStatusRules
};
