const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const authResponse = (user, statusCode, res) =>
  res.status(statusCode).json({
    success: true,
    token: generateToken(user._id),
    user: user.toPublic(),
  });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'Email already registered', [
      { field: 'email', message: 'This email is already registered' },
    ]);
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash });

  authResponse(user, 201, res);
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user ? await user.comparePassword(password) : false;

  // Same message for unknown email and wrong password (no user enumeration).
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  authResponse(user, 200, res);
});

// GET /api/auth/me (authenticate middleware has loaded req.user)
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

module.exports = { register, login, getMe };
