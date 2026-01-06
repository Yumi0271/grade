import { Request, Response } from 'express';
import { gradeManager } from '../storage/database/gradeManager.js';
import Result from '../utils/Result.js';

export const getAllGrades = async (req: Request, res: Response) => {
  try {
    const { limit, skip, student_id, course_id } = req.query;

    const result = await gradeManager.getGrades({
      skip: skip ? parseInt(skip as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      filters: {
        student_id: student_id as string,
        course_id: course_id as string,
      },
    });

    // 转换为 camelCase 格式
    const rows = result.map((grade: any) => ({
      studentId: grade.student_id,
      courseId: grade.course_id,
      grade: grade.grade,
    }));

    res.json(Result.successData({ rows, total: rows.length }));
  } catch (error) {
    console.error('获取成绩列表失败:', error);
    res.json(Result.error('获取成绩列表失败'));
  }
};

export const getGradeByStudentAndCourse = async (req: Request, res: Response) => {
  try {
    const { student_id, course_id } = req.params;
    const grade = await gradeManager.getGradeByStudentAndCourse(student_id, course_id);

    if (!grade) {
      return res.json(Result.error('查询失败'));
    }

    // 转换为 camelCase 格式
    const data = {
      studentId: grade.student_id,
      courseId: grade.course_id,
      grade: grade.grade,
    };

    res.json(Result.successData(data));
  } catch (error) {
    console.error('查询成绩详情失败:', error);
    res.json(Result.error('查询失败'));
  }
};

export const createGrade = async (req: Request, res: Response) => {
  try {
    const { student_id, course_id, grade: gradeValue } = req.body;

    const createdGrade = await gradeManager.createGrade({
      student_id,
      course_id,
      grade: gradeValue,
    });

    res.json(Result.success());
  } catch (error: any) {
    console.error('创建成绩失败:', error);
    if (error.code === '23505') {
      return res.json(Result.error('成绩记录已存在'));
    }
    res.json(Result.error('创建失败'));
  }
};

export const updateGrade = async (req: Request, res: Response) => {
  try {
    const { student_id, course_id } = req.params;
    const { grade: gradeValue } = req.body;

    const updatedGrade = await gradeManager.updateGrade(student_id, course_id, {
      grade: gradeValue,
    });

    if (!updatedGrade) {
      return res.json(Result.error('修改失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('更新成绩失败:', error);
    res.json(Result.error('更新失败'));
  }
};

export const deleteGrade = async (req: Request, res: Response) => {
  try {
    const { student_id, course_id } = req.params;

    const success = await gradeManager.deleteGrade(student_id, course_id);

    if (!success) {
      return res.json(Result.error('删除失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('删除成绩失败:', error);
    res.json(Result.error('删除失败'));
  }
};

export const getGradesByStudentId = async (req: Request, res: Response) => {
  try {
    const { student_id } = req.params;
    console.log('收到查询学生成绩请求，学生ID:', student_id); // 添加调试日志
    
    const result = await gradeManager.getGradesByStudentId(student_id);
    console.log('查询结果:', result); // 添加调试日志

    // 转换为 camelCase 格式，包含课程名称和教师信息
    const rows = result.map((grade: any) => ({
      courseName: grade && grade.course_name ? grade.course_name : '未知课程',
      courseId: grade && grade.course_id ? grade.course_id : '未知课程',
      teacherId: grade && grade.teacher_id ? grade.teacher_id : '未知教师',
      grade: grade && grade.grade_value !== undefined ? grade.grade_value : null,
    }));

    console.log('转换后的行数据:', rows); // 添加调试日志
    res.json(Result.successData(rows)); // 直接返回数组，与API设计一致
  } catch (error) {
    console.error('获取学生成绩失败:', error);
    res.json(Result.error('获取学生成绩失败'));
  }
};

export const getGradesByCourseId = async (req: Request, res: Response) => {
  try {
    const { course_id } = req.params;
    const result = await gradeManager.getGradesByCourseId(course_id);

    // 转换为 camelCase 格式
    const rows = result.map((grade: any) => ({
      studentId: grade.student_id,
      courseId: grade.course_id,
      grade: grade.grade_value,
    }));

    res.json(Result.successData({ rows, total: rows.length }));
  } catch (error) {
    console.error('获取课程成绩失败:', error);
    res.json(Result.error('获取课程成绩失败'));
  }
};