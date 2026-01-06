import { Request, Response } from 'express';
import { studentManager } from '../storage/database/studentManager.js';
import Result from '../utils/Result.js';

export const getAllStudents = async (req: Request, res: Response) => {
  try {
    const { name, gender, page, pageSize } = req.query;

    const result = await studentManager.getStudents({
      name: name as string,
      gender: gender as string,
      page: page ? parseInt(page as string) : 1,
      pageSize: pageSize ? parseInt(pageSize as string) : 10,
    });

    // 转换为 camelCase 格式
    const rows = result.rows.map((student: any) => ({
      studentId: student.student_id,
      name: student.name,
      gender: student.gender,
    }));

    res.json(Result.successData({ rows, total: result.total }));
  } catch (error) {
    console.error('查询学生列表失败:', error);
    res.json(Result.error('查询失败'));
  }
};

export const getStudentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const student = await studentManager.getStudentById(id);

    if (!student) {
      return res.json(Result.error('查询失败'));
    }

    // 转换为 camelCase 格式
    const data = {
      studentId: student.student_id,
      name: student.name,
      gender: student.gender,
    };

    res.json(Result.successData(data));
  } catch (error) {
    console.error('查询学生详情失败:', error);
    res.json(Result.error('查询失败'));
  }
};

export const createStudent = async (req: Request, res: Response) => {
  try {
    const { studentId, name, gender } = req.body;

    // 验证学号格式
    if (!studentId || studentId.length !== 10) {
      return res.json(Result.error('学号格式不正确'));
    }

    // 验证性别
    if (!['M', 'F'].includes(gender)) {
      return res.json(Result.error('性别只能是M或F'));
    }

    const student = await studentManager.createStudent({
      student_id: studentId,
      name,
      gender,
    });

    res.json(Result.success());
  } catch (error: any) {
    console.error('新增学生失败:', error);
    if (error.code === '23505') {
      return res.json(Result.error('学号已存在'));
    }
    res.json(Result.error('新增失败'));
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { studentId, name, gender } = req.body;

    // 验证性别
    if (gender && !['M', 'F'].includes(gender)) {
      return res.json(Result.error('性别只能是M或F'));
    }

    const student = await studentManager.updateStudent(studentId, {
      name,
      gender,
    });

    if (!student) {
      return res.json(Result.error('修改失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('修改学生失败:', error);
    res.json(Result.error('修改失败'));
  }
};

export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const success = await studentManager.deleteStudent(id);

    if (!success) {
      return res.json(Result.error('删除失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('删除学生失败:', error);
    res.json(Result.error('删除失败'));
  }
};