const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// Requires "Authorization: Bearer <token>". Loads the user onto req.user.
const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  const token = header.slice(7).trim();
  if (!token) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  // Bad or expired tokens throw here and are mapped in errorHandler.
  const payload = jwt.verify(token, env.JWT_SECRET);

  const user = await User.findById(payload.id);
  if (!user) {
    throw new ApiError(401, 'User for this token no longer exists');
  }

  req.user = { id: user._id.toString(), name: user.name, email: user.email };
  next();
});

module.exports = authenticate;
