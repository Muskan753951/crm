const Lead = require('../models/Lead');

/**
 * @desc    Submit a new contact lead
 * @route   POST /api/leads
 * @access  Public
 */
const createLead = async (req, res, next) => {
  const { name, email, budget, message } = req.body;

  try {
    const lead = await Lead.create({
      name,
      email,
      budget,
      message,
      status: 'New' // Explicitly set status to New
    });

    res.status(201).json({
      success: true,
      message: 'Lead captured successfully',
      lead: {
        id: lead._id,
        name: lead.name,
        email: lead.email,
        budget: lead.budget,
        message: lead.message,
        status: lead.status,
        createdAt: lead.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all leads with filtering, search, and pagination
 * @route   GET /api/leads
 * @access  Private (Authenticated Admin)
 */
const getLeads = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    // Construct dynamic query filter
    const query = {};

    // 1. Filter by lead status if provided
    if (status && ['New', 'Contacted', 'Closed'].includes(status)) {
      query.status = status;
    }

    // 2. Search query filter (matches name, email, or message using case-insensitive regex)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    // 3. Compute pagination configurations
    const skipCount = (parseInt(page) - 1) * parseInt(limit);
    const totalLeads = await Lead.countDocuments(query);

    // 4. Query database sorted by newest submissions first
    const leads = await Lead.find(query)
      .sort({ createdAt: -1 })
      .skip(skipCount)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: leads.length,
      totalLeads,
      totalPages: Math.ceil(totalLeads / parseInt(limit)),
      currentPage: parseInt(page),
      leads
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a lead status
 * @route   PUT /api/leads/:id/status
 * @access  Private (Authenticated Admin)
 */
const updateLeadStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    // Find the lead and update the status
    const lead = await Lead.findById(id);

    if (!lead) {
      res.status(404);
      throw new Error(`Lead with ID ${id} not found`);
    }

    lead.status = status;
    await lead.save();

    res.status(200).json({
      success: true,
      message: `Lead status updated to ${status} successfully`,
      lead
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLead,
  getLeads,
  updateLeadStatus
};
