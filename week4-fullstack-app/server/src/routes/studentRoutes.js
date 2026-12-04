const express = require('express');
const controller = require('../controllers/studentController');
const attendanceController = require('../controllers/attendanceController');

const router = express.Router();

router.get('/health', controller.healthCheck);
router.get('/students/stats', controller.getStudentStats);
router.get('/students/export', controller.exportStudentsCsv);
router.get('/students', controller.getAllStudents);
router.get('/students/:id', controller.getStudentById);
router.post('/students', controller.createStudent);
router.put('/students/:id', controller.updateStudent);
router.delete('/students/:id', controller.deleteStudent);

router.get('/attendance', attendanceController.getAttendanceRegister);
router.post('/attendance/bulk', attendanceController.saveBulkAttendance);
router.get('/attendance/reports', attendanceController.getAttendanceReports);
router.get('/attendance/export', attendanceController.exportAttendanceCsv);

module.exports = router;
