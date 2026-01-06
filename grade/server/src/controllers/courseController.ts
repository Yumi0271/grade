import { Request, Response } from 'express';
import { courseManager } from '../storage/database/courseManager.js';
import { getEnrollmentsByStudent, getCoursesByIds, enrollCourse as enrollCourseDb, dropCourse as dropCourseDb } from '../storage/database/enrollmentManager.js'; // 导入真实的选课管理器
import Result from '../utils/Result.js';

export const getAllCourses = async (req: Request, res: Response) => {
  try {
    const { limit, skip, teacher_id } = req.query;

    const result = await courseManager.getCourses({
      limit: limit ? parseInt(limit as string) : undefined,
      skip: skip ? parseInt(skip as string) : undefined,
      filters: {
        teacher_id: teacher_id as string | undefined,
      },
    });

    // 转换为 camelCase 格式
    const rows = result.map((course: any) => ({
      courseId: course.course_id,
      courseName: course.course_name,
      courseType: course.course_type,
      status: course.status,
      teacherId: course.teacher_id,
    }));

    res.json(Result.successData({ rows, total: rows.length }));
  } catch (error) {
    console.error('获取课程列表失败:', error);
    res.json(Result.error('获取课程列表失败'));
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const course = await courseManager.getCourseById(id);

    if (!course) {
      return res.json(Result.error('查询失败'));
    }

    // 转换为 camelCase 格式
    const data = {
      courseId: course.course_id,
      courseName: course.course_name,
      courseType: course.course_type,
      status: course.status,
      teacherId: course.teacher_id,
    };

    res.json(Result.successData(data));
  } catch (error) {
    console.error('查询课程详情失败:', error);
    res.json(Result.error('查询失败'));
  }
};

export const createCourse = async (req: Request, res: Response) => {
  try {
    const { name, code, teacher_id } = req.body;

    const course = await courseManager.createCourse({
      course_name: name,
      course_id: code,
      teacher_id,
    });

    res.json(Result.success());
  } catch (error: any) {
    console.error('创建课程失败:', error);
    if (error.code === '23505') {
      return res.json(Result.error('课程编号已存在'));
    }
    res.json(Result.error('创建失败'));
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, code, teacher_id } = req.body;

    const course = await courseManager.updateCourse(id, {
      course_name: name,
      course_id: code,
      teacher_id,
    });

    if (!course) {
      return res.json(Result.error('修改失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('更新课程失败:', error);
    res.json(Result.error('更新失败'));
  }
};

export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const success = await courseManager.deleteCourse(id);

    if (!success) {
      return res.json(Result.error('删除失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('删除课程失败:', error);
    res.json(Result.error('删除失败'));
  }
};

// 获取学生的已选课程
export const getEnrolledCourses = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    
    // 获取学生的选课记录
    const enrollments = await getEnrollmentsByStudent(studentId);
    
    // 获取课程详情
    const courseIds = enrollments.map((enrollment: any) => enrollment.course_id);
    const courses = await getCoursesByIds(courseIds);
    
    // 转换为前端所需格式
    const rows = courses.map((course: any) => ({
      courseId: course.course_id,
      courseName: course.course_name,
      courseType: course.course_type,
      status: course.status,
      teacherId: course.teacher_id,
    }));
    
    res.json(Result.successData(rows));
  } catch (error) {
    console.error('获取学生已选课程失败:', error);
    res.json(Result.error('获取学生已选课程失败'));
  }
};

// 获取学生的课程表
export const getStudentSchedule = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    
    // 获取学生的选课记录
    const enrollments = await getEnrollmentsByStudent(studentId);
    
    // 获取课程详情
    const courseIds = enrollments.map((enrollment: any) => enrollment.course_id);
    const courses = await getCoursesByIds(courseIds);
    
    // 转换为前端所需格式（包含时间地点等信息）
    const rows = courses.map((course: any) => ({
      courseId: course.course_id,
      courseName: course.course_name,
      teacherId: course.teacher_id,
      classTime: '待定', // 上课时间
      location: '待定', // 上课地点
    }));
    
    res.json(Result.successData(rows));
  } catch (error) {
    console.error('获取学生课程表失败:', error);
    res.json(Result.error('获取学生课程表失败'));
  }
};

// 学生选课
export const enrollCourse = async (req: Request, res: Response) => {
  try {
    const { course_id } = req.body;
    const studentId = req.body.student_id || req.headers['student_id']; // 从请求体或头部获取学生ID
    
    // 验证参数
    if (!course_id || !studentId) {
      return res.json(Result.error('缺少必要参数'));
    }
    
    // 检查课程是否存在
    const course = await courseManager.getCourseById(course_id);
    if (!course) {
      return res.json(Result.error('课程不存在'));
    }
    
    // 执行选课操作
    const success = await enrollCourseDb(studentId as string, course_id);
    
    if (success) {
      res.json(Result.success());
    } else {
      res.json(Result.error('选课失败'));
    }
  } catch (error) {
    console.error('选课失败:', error);
    res.json(Result.error('选课失败'));
  }
};

// 学生退课
export const dropCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const studentId = req.body.student_id || req.headers['student_id']; // 从前端请求体或头部获取学生ID
    
    // 验证参数
    if (!courseId || !studentId) {
      return res.json(Result.error('缺少必要参数'));
    }
    
    // 执行退课操作
    const success = await dropCourseDb(studentId as string, courseId);
    
    if (success) {
      res.json(Result.success());
    } else {
      res.json(Result.error('退课失败'));
    }
  } catch (error) {
    console.error('退课失败:', error);
    res.json(Result.error('退课失败'));
  }
};