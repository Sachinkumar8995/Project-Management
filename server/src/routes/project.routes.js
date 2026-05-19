import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject
} from '../controllers/project.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.route('/').get(getProjects).post(createProject);
router.route('/:id').put(updateProject).delete(deleteProject);

export default router;
