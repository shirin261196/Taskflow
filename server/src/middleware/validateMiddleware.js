import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Validates that a route parameter is a valid MongoDB ObjectId.
 */
export const validateObjectId = (paramName = 'id') => (req, _res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new ApiError(400, `Invalid ${paramName} format`));
  }
  return next();
};

const sendValidationErrors = (errors, next) => {
  if (errors.length > 0) {
    return next(new ApiError(400, errors[0].message, errors));
  }
  return next();
};

export const validateRegister = (req, _res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Full name must be at least 2 characters' });
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid email address' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  return sendValidationErrors(errors, next);
};

export const validateLogin = (req, _res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid email address' });
  }
  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  return sendValidationErrors(errors, next);
};

export const validateProfileUpdate = (req, _res, next) => {
  const { name, email, newPassword, currentPassword } = req.body;
  const errors = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Full name must be at least 2 characters' });
  }
  if (email !== undefined && (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()))) {
    errors.push({ field: 'email', message: 'Please provide a valid email address' });
  }
  if (newPassword !== undefined && newPassword !== '') {
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      errors.push({ field: 'newPassword', message: 'New password must be at least 6 characters' });
    }
    if (!currentPassword || typeof currentPassword !== 'string') {
      errors.push({
        field: 'currentPassword',
        message: 'Current password is required to set a new password',
      });
    }
  }

  return sendValidationErrors(errors, next);
};

export const validateProjectPayload = (req, _res, next) => {
  const { name, color, status } = req.body;
  const errors = [];
  const isCreate = req.method === 'POST';

  if ((isCreate || name !== undefined) && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Project name must be at least 2 characters' });
  }
  if (color !== undefined && color !== '' && !HEX_COLOR_REGEX.test(color)) {
    errors.push({ field: 'color', message: 'Color must be a valid hex code (e.g. #4F46E5)' });
  }
  if (status !== undefined && !['active', 'completed', 'archived'].includes(status)) {
    errors.push({ field: 'status', message: 'Status must be active, completed, or archived' });
  }

  return sendValidationErrors(errors, next);
};

export const validateTaskPayload = (req, _res, next) => {
  const { title, project, status, priority, dueDate } = req.body;
  const errors = [];
  const isCreate = req.method === 'POST';

  if ((isCreate || title !== undefined) && (typeof title !== 'string' || title.trim().length < 2)) {
    errors.push({ field: 'title', message: 'Task title must be at least 2 characters' });
  }
  if ((isCreate || project !== undefined) && !mongoose.Types.ObjectId.isValid(project)) {
    errors.push({ field: 'project', message: 'Please select a valid project' });
  }
  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    errors.push({ field: 'status', message: 'Status must be todo, in_progress, or completed' });
  }
  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    errors.push({ field: 'priority', message: 'Priority must be low, medium, or high' });
  }
  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.push({ field: 'dueDate', message: 'Due date must be a valid date' });
    }
  }

  return sendValidationErrors(errors, next);
};

export const validateTaskStatusPayload = (req, _res, next) => {
  const { status } = req.body;
  if (!status || !TASK_STATUSES.includes(status)) {
    return next(
      new ApiError(400, 'Status must be todo, in_progress, or completed', [
        { field: 'status', message: 'Status must be todo, in_progress, or completed' },
      ])
    );
  }
  return next();
};
