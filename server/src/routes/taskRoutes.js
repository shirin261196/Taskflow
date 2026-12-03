import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateObjectId,
  validateTaskPayload,
  validateTaskStatusPayload,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.route('/').get(getTasks).post(validateTaskPayload, createTask);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getTaskById)
  .put(validateTaskPayload, updateTask)
  .delete(deleteTask);

router.patch(
  '/:id/status',
  validateObjectId('id'),
  validateTaskStatusPayload,
  updateTaskStatus
);

export default router;
