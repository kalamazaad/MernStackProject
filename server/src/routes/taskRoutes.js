import { Router } from 'express';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from '../controllers/taskController.js';
import { validateObjectId, validateTaskPayload } from '../middleware/validate.js';

const router = Router();

router.get('/', listTasks);
router.post('/', validateTaskPayload(false), createTask);
router.patch('/:id', validateObjectId('id'), validateTaskPayload(true), updateTask);
router.delete('/:id', validateObjectId('id'), deleteTask);

export default router;
