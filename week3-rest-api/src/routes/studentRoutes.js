import { Router } from 'express';
import {
  deleteStudent,
  getAllStudents,
  getStudentById,
  registerStudent,
  updateStudent,
} from '../controllers/studentController.js';

const router = Router();

router.post('/', registerStudent);
router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;
