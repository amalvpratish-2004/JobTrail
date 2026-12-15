const mongoose = require('mongoose');
const env = require('../config/env');

// Central error handler. Every error becomes a consistent JSON response.
// `_next` must stay in the signature so Express treats this as an error handler.
function errorHandler(err, _req, res, _next) {
  let statusCode = 500;
  let message = 'Something went wrong';
  let errors;

  if (err.isApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message = field === 'email' ? 'Email already registered' : 'Duplicate value';
    if (field) errors = [{ field, message: `This ${field} is already in use` }];
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = err.name === 'TokenExpiredError' ? 'Token expired, please log in again' : 'Invalid token';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON body';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (statusCode >= 500 && env.NODE_ENV === 'development') {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}

module.exports = errorHandler;
