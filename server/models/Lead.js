const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name must not exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    budget: {
      type: String,
      required: [true, 'Budget range is required'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters long'],
      maxlength: [1000, 'Message must not exceed 1000 characters']
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['New', 'Contacted', 'Closed'],
        message: 'Status must be one of: New, Contacted, Closed'
      },
      default: 'New'
    }
  },
  {
    timestamps: true
  }
);

// Indexes to speed up queries on the admin dashboard
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ name: 'text', email: 'text', message: 'text' }); // Search index for text searches

const Lead = mongoose.model('Lead', leadSchema);

module.exports = Lead;
