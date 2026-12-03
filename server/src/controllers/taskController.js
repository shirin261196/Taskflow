import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

/**
 * Verifies that a project exists and belongs to the authenticated user.
 */
const assertProjectOwnership = async (projectId, userId) => {
  const project = await Project.findOne({ _id: projectId, user: userId });
  if (!project) {
    throw new ApiError(404, 'Associated project not found');
  }
  return project;
};

/**
 * GET /api/tasks
 * Lists tasks for the authenticated user with search, filters, and sorting.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, project, sortBy = 'createdAt', order = 'desc' } = req.query;

  const filter = { user: req.user._id };

  if (status && TASK_STATUSES.includes(status)) {
    filter.status = status;
  }

  if (priority && TASK_PRIORITIES.includes(priority)) {
    filter.priority = priority;
  }

  if (project && mongoose.Types.ObjectId.isValid(project)) {
    filter.project = project;
  }

  if (search && search.trim()) {
    const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: safePattern }, { description: safePattern }];
  }

  const allowedSortFields = new Set(['dueDate', 'createdAt']);
  const sortField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const sortOptions =
    sortField === 'dueDate'
      ? { dueDate: sortDirection, createdAt: -1 }
      : { createdAt: sortDirection };

  const tasks = await Task.find(filter)
    .populate('project', 'name color status')
    .sort(sortOptions)
    .lean();

  res.status(200).json({
    success: true,
    data: {
      tasks,
    },
  });
});

/**
 * GET /api/tasks/:id
 * Returns a single task owned by the authenticated user.
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id })
    .populate('project', 'name color status')
    .lean();

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    data: {
      task,
    },
  });
});

/**
 * POST /api/tasks
 * Creates a task under one of the authenticated user's projects.
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, project } = req.body;

  await assertProjectOwnership(project, req.user._id);

  const task = await Task.create({
    user: req.user._id,
    project,
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    status: status || 'todo',
    priority: priority || 'medium',
    dueDate: dueDate ? new Date(dueDate) : null,
  });

  await task.populate('project', 'name color status');

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: {
      task,
    },
  });
});

/**
 * PUT /api/tasks/:id
 * Updates a task owned by the authenticated user.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const { title, description, status, priority, dueDate, project } = req.body;

  if (project && project !== task.project.toString()) {
    await assertProjectOwnership(project, req.user._id);
    task.project = project;
  }

  if (typeof title === 'string') task.title = title.trim();
  if (typeof description === 'string') task.description = description.trim();
  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (dueDate !== undefined) {
    task.dueDate = dueDate ? new Date(dueDate) : null;
  }

  await task.save();
  await task.populate('project', 'name color status');

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: {
      task,
    },
  });
});

/**
 * PATCH /api/tasks/:id/status
 * Quickly updates a task's status (todo, in_progress, completed).
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { status: req.body.status },
    { new: true, runValidators: true }
  ).populate('project', 'name color status');

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    message: 'Task status updated',
    data: {
      task,
    },
  });
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task owned by the authenticated user.
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: {
      id: task._id,
    },
  });
});
