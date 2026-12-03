import Project from '../models/Project.js';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

/**
 * Computes per-project task totals and completion percentage for a user's projects.
 */
const enrichProjectsWithProgress = async (projects, userId) => {
  if (projects.length === 0) return [];

  const projectIds = projects.map((p) => p._id);
  const stats = await Task.aggregate([
    {
      $match: {
        user: userId,
        project: { $in: projectIds },
      },
    },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] },
        },
        todoTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(stats.map((item) => [item._id.toString(), item]));

  return projects.map((projectDoc) => {
    const project = typeof projectDoc.toObject === 'function' ? projectDoc.toObject() : projectDoc;
    const projectStats = statsMap.get(project._id.toString()) || {
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      todoTasks: 0,
    };

    const progress =
      projectStats.totalTasks > 0
        ? Math.round((projectStats.completedTasks / projectStats.totalTasks) * 100)
        : 0;

    return {
      ...project,
      totalTasks: projectStats.totalTasks,
      completedTasks: projectStats.completedTasks,
      inProgressTasks: projectStats.inProgressTasks,
      todoTasks: projectStats.todoTasks,
      progress,
    };
  });
};

/**
 * GET /api/projects
 * Lists all projects belonging to the authenticated user with computed progress.
 */
export const getProjects = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = { user: req.user._id };

  if (status && ['active', 'completed', 'archived'].includes(status)) {
    filter.status = status;
  }

  if (search && search.trim()) {
    const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: safePattern }, { description: safePattern }];
  }

  const projects = await Project.find(filter).sort({ createdAt: -1 }).lean();
  const enrichedProjects = await enrichProjectsWithProgress(projects, req.user._id);

  res.status(200).json({
    success: true,
    data: {
      projects: enrichedProjects,
    },
  });
});

/**
 * GET /api/projects/:id
 * Returns a single project owned by the authenticated user.
 */
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, user: req.user._id }).lean();
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const [enrichedProject] = await enrichProjectsWithProgress([project], req.user._id);

  res.status(200).json({
    success: true,
    data: {
      project: enrichedProject,
    },
  });
});

/**
 * POST /api/projects
 * Creates a new project owned by the authenticated user.
 */
export const createProject = asyncHandler(async (req, res) => {
  const { name, description, color, status } = req.body;

  const project = await Project.create({
    user: req.user._id,
    name: name.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    color: color || '#4F46E5',
    status: status || 'active',
  });

  const [enrichedProject] = await enrichProjectsWithProgress([project], req.user._id);

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: {
      project: enrichedProject,
    },
  });
});

/**
 * PUT /api/projects/:id
 * Updates a project owned by the authenticated user.
 */
export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const { name, description, color, status } = req.body;

  if (typeof name === 'string') project.name = name.trim();
  if (typeof description === 'string') project.description = description.trim();
  if (color) project.color = color;
  if (status) project.status = status;

  await project.save();
  const [enrichedProject] = await enrichProjectsWithProgress([project], req.user._id);

  res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: {
      project: enrichedProject,
    },
  });
});

/**
 * DELETE /api/projects/:id
 * Deletes a user's project and all tasks associated with it.
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  await Task.deleteMany({ project: project._id, user: req.user._id });

  res.status(200).json({
    success: true,
    message: 'Project and its associated tasks deleted successfully',
    data: {
      id: project._id,
    },
  });
});
