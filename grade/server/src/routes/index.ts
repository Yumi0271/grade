import { Router } from 'express';
import * as studentController from '../controllers/studentController.js';
import * as teacherController from '../controllers/teacherController.js';
import * as courseController from '../controllers/courseController.js';
import * as gradeController from '../controllers/gradeController.js';

const router = Router();

// 学生路由（符合前端API请求路径）
router.get('/students', studentController.getAllStudents);
router.get('/students/:id', studentController.getStudentById);
router.post('/students', studentController.createStudent);
router.put('/students', studentController.updateStudent);
router.delete('/students/:id', studentController.deleteStudent);

// 教师路由
router.get('/teachers', teacherController.getAllTeachers);
router.get('/teachers/:id', teacherController.getTeacherById);
router.post('/teachers', teacherController.createTeacher);
router.put('/teachers/:id', teacherController.updateTeacher);
router.delete('/teachers/:id', teacherController.deleteTeacher);
router.get('/teachers/search', teacherController.searchTeachers);

// 课程路由
router.get('/courses', courseController.getAllCourses);
router.get('/courses/:id', courseController.getCourseById);
router.post('/courses', courseController.createCourse);
router.put('/courses/:id', courseController.updateCourse);
router.delete('/courses/:id', courseController.deleteCourse);
// 学生选课相关路由
router.get('/students/:studentId/courses', courseController.getEnrolledCourses);
router.get('/students/:studentId/schedule', courseController.getStudentSchedule);
router.post('/enrollments', courseController.enrollCourse);
router.delete('/enrollments/:courseId', courseController.dropCourse);

// 成绩路由
router.get('/grades', gradeController.getAllGrades);
// 由于enrollments表使用复合键，使用学生ID和课程ID获取特定成绩
router.get('/grades/:student_id/:course_id', gradeController.getGradeByStudentAndCourse);
router.post('/grades', gradeController.createGrade);
// 使用学生ID和课程ID更新成绩
router.put('/grades/:student_id/:course_id', gradeController.updateGrade);
// 使用学生ID和课程ID删除成绩
router.delete('/grades/:student_id/:course_id', gradeController.deleteGrade);
router.get('/grades/student/:student_id', gradeController.getGradesByStudentId);
router.get('/grades/course/:course_id', gradeController.getGradesByCourseId);

export default router;