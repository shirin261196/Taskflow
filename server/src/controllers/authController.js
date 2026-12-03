import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

/**
 * POST /api/auth/register
 * Registers a new user and returns a signed JWT.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, jobTitle } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    jobTitle: typeof jobTitle === 'string' ? jobTitle.trim() : '',
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: {
      user: user.toSafeObject(),
      token,
    },
  });
});

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a signed JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: user.toSafeObject(),
      token,
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
    },
  });
});

/**
 * PUT /api/auth/profile
 * Updates the authenticated user's profile details and optional password.
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, jobTitle, currentPassword, newPassword } = req.body;

  const userQuery = User.findById(req.user._id);
  if (newPassword) {
    userQuery.select('+password');
  }

  const user = await userQuery;
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (typeof name === 'string') {
    user.name = name.trim();
  }

  if (typeof jobTitle === 'string') {
    user.jobTitle = jobTitle.trim();
  }

  if (typeof email === 'string') {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== user.email) {
      const emailTaken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });
      if (emailTaken) {
        throw new ApiError(409, 'Email address is already in use');
      }
      user.email = normalizedEmail;
    }
  }

  if (newPassword) {
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    user.password = newPassword;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.toSafeObject(),
    },
  });
});
