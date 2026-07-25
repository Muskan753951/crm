const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env configurations from server directory root
dotenv.config({ path: path.join(__dirname, '../.env') });

const Admin = require('../models/Admin');
const connectDB = require('../config/db');

const seedAdmin = async () => {
  try {
    // 1. Validate email and password presence in env
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error('Error: Please specify ADMIN_EMAIL and ADMIN_PASSWORD in your .env file before running seed.');
      process.exit(1);
    }

    console.log('Connecting to database for seeding...');
    await connectDB();

    // 2. Check if admin with matching email exists
    const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });

    if (existingAdmin) {
      console.log(`Admin account with email '${email}' already exists. Updating password...`);
      existingAdmin.password = password; // Pre-save hooks will handle password re-hashing
      await existingAdmin.save();
      console.log('Admin password updated successfully.');
    } else {
      console.log(`No existing admin found. Creating new admin user: ${email}...`);
      await Admin.create({
        email,
        password
      });
      console.log('Admin user seeded successfully.');
    }

    // 3. Gracefully close DB pool and exit
    mongoose.connection.close();
    console.log('Database seeding complete. Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed with error: ${error.message}`);
    mongoose.connection.close();
    process.exit(1);
  }
};

// Run the script
seedAdmin();
