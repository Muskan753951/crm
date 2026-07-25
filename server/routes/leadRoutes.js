const express = require('express');
const router = express.Router();

const { createLead, getLeads, updateLeadStatus } = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');
const { createLeadRules, updateStatusRules } = require('../validations/leadValidator');
const { validate } = require('../middleware/validationMiddleware');

// Public lead submission endpoint with client validator schemas
router.post('/', createLeadRules, validate, createLead);

// Protected admin fetch route with search queries and paging
router.get('/', protect, getLeads);

// Protected status modification route with URL parameter validators
router.put('/:id/status', protect, updateStatusRules, validate, updateLeadStatus);

module.exports = router;
