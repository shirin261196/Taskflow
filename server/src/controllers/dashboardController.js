import Project from '../models/Project.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/dashboard/stats
 * Aggregates user-scoped project & task metrics for the dashboard overview.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [projects, statusCounts, projectTaskStats, recentTasks, upcomingDeadlines] =
    await Promise.all([
      Project.find({ user: userId }).sort({ createdAt: -1 }).lean(),
      Task.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: '$project',
            totalTasks: { $sum: 1 },
            completedTasks: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
            },
          },
        },
      ]),
      Task.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('project', 'name color')
        .lean(),
      Task.find({
        user: userId,
        status: { $ne: 'completed' },
        dueDate: { $ne: null },
      })
        .sort({ dueDate: 1 })
        .limit(6)
        .populate('project', 'name color')
        .lean(),
    ]);

  const countByStatus = statusCounts.reduce(
    (acc, item) => {
      acc[item._id] = item.count;
      return acc;
    },
    { todo: 0, in_progress: 0, completed: 0 }
  );

  const totalTasks =
    countByStatus.todo + countByStatus.in_progress + countByStatus.completed;
  const completionRate =
    totalTasks > 0 ? Math.round((countByStatus.completed / totalTasks) * 100) : 0;

  const projectStatsMap = new Map(
    projectTaskStats.map((item) => [item._id.toString(), item])
  );

  const projectProgress = projects.slice(0, 6).map((project) => {
    const stats = projectStatsMap.get(project._id.toString()) || {
      totalTasks: 0,
      completedTasks: 0,
    };
    const progress =
      stats.totalTasks > 0
        ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
        : 0;

    return {
      _id: project._id,
      name: project.name,
      color: project.color,
      status: project.status,
      totalTasks: stats.totalTasks,
      completedTasks: stats.completedTasks,
      progress,
    };
  });

  res.status(200).json({
    success: true,
    data: {
      counts: {
        totalProjects: projects.length,
        totalTasks,
        todoTasks: countByStatus.todo,
        inProgressTasks: countByStatus.in_progress,
        completedTasks: countByStatus.completed,
        completionRate,
      },
      recentTasks,
      upcomingDeadlines,
      projectProgress,
    },
  });
});
