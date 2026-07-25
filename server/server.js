const dotenv = require('dotenv');
// 1. Load environment variables before any other imports
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');

// Handle synchronous global exceptions to prevent crash logs leakage
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down server...');
  console.error(err.name, err.message);
  process.exit(1);
});

// 2. Initialise Database Connection
connectDB();

// 3. Start listening to port requests
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle asynchronous promise rejections gracefully
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down server gracefully...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
