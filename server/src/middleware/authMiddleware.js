import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Protects private routes by verifying the Bearer JWT and attaching req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized. Missing authentication token.');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new ApiError(401, 'Not authorized. Token is empty.');
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, 'Server authentication configuration error.');
  }

  const decoded = jwt.verify(token, secret);
  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    throw new ApiError(401, 'Not authorized. User account no longer exists.');
  }

  req.user = user;
  next();
});
