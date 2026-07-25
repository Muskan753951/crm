/**
 * Centralized global error handling middleware.
 * Formats database, runtime, and custom errors into standard, secure JSON responses.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';
  let errors = [];

  // Log details during development
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  // Handle unique email index violations in MongoDB (Code 11000)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate field value entered: ${field}`;
    errors = [{ field, message: `${field} is already in use` }];
  }

  // Handle Mongoose DB Validation Errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failure';
    errors = Object.values(err.errors).map(val => ({
      field: val.path,
      message: val.message
    }));
  }

  // Handle Mongoose incorrect ObjectID Cast Errors
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field '${err.path}'`;
    errors = [{ field: err.path, message: `Cast to ${err.kind} failed for value "${err.value}"` }];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = {
  errorHandler
};
