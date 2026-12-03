import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateObjectId,
  validateProjectPayload,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.route('/').get(getProjects).post(validateProjectPayload, createProject);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getProjectById)
  .put(validateProjectPayload, updateProject)
  .delete(deleteProject);

export default router;
