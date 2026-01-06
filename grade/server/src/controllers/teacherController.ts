import { Request, Response } from 'express';
import { teacherManager } from '../storage/database/teacherManager.js';
import Result from '../utils/Result.js';

export const getAllTeachers = async (req: Request, res: Response) => {
  try {
    const { search, limit, skip } = req.query;

    const result = await teacherManager.getTeachers({
      search: search as string,
      limit: limit ? parseInt(limit as string) : undefined,
      skip: skip ? parseInt(skip as string) : undefined,
    });

    // 转换为 camelCase 格式
    const rows = result.map((teacher: any) => ({
      teacherId: teacher.teacher_id,
      name: teacher.name,
      gender: teacher.gender,
      title: teacher.title,
    }));

    res.json(Result.successData({ rows, total: rows.length }));
  } catch (error) {
    console.error('获取教师列表失败:', error);
    res.json(Result.error('获取教师列表失败'));
  }
};

export const getTeacherById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const teacher = await teacherManager.getTeacherById(id);

    if (!teacher) {
      return res.json(Result.error('查询失败'));
    }

    // 转换为 camelCase 格式
    const data = {
      teacherId: teacher.teacher_id,
      name: teacher.name,
      gender: teacher.gender,
      title: teacher.title,
    };

    res.json(Result.successData(data));
  } catch (error) {
    console.error('查询教师详情失败:', error);
    res.json(Result.error('查询失败'));
  }
};

export const createTeacher = async (req: Request, res: Response) => {
  try {
    const { name, teacher_id, department, email, phone } = req.body;

    // 检查工号是否重复
    const existing = await teacherManager.getTeacherByTeacherId(teacher_id);
    if (existing) {
      return res.json(Result.error('工号已存在'));
    }

    const teacher = await teacherManager.createTeacher({
      name,
      teacher_id,
      department,
      email,
      phone,
    });

    res.json(Result.success());
  } catch (error: any) {
    console.error('创建教师失败:', error);
    if (error.code === '23505') {
      return res.json(Result.error('工号已存在'));
    }
    res.json(Result.error('创建失败'));
  }
};

export const updateTeacher = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, teacher_id, department, email, phone } = req.body;

    const teacher = await teacherManager.updateTeacher(id, {
      name,
      teacher_id,
      department,
      email,
      phone,
    });

    if (!teacher) {
      return res.json(Result.error('修改失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('更新教师失败:', error);
    res.json(Result.error('更新失败'));
  }
};

export const deleteTeacher = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const success = await teacherManager.deleteTeacher(id);

    if (!success) {
      return res.json(Result.error('删除失败'));
    }

    res.json(Result.success());
  } catch (error) {
    console.error('删除教师失败:', error);
    res.json(Result.error('删除失败'));
  }
};

export const searchTeachers = async (req: Request, res: Response) => {
  try {
    const { name } = req.query;

    if (!name) {
      return getAllTeachers(req, res);
    }

    const result = await teacherManager.getTeachers({
      search: name as string,
    });

    // 转换为 camelCase 格式，包含所有字段
    const rows = result.map((teacher: any) => ({
      teacherId: teacher.teacher_id,
      name: teacher.name,
      gender: teacher.gender,
      title: teacher.title,
      department: teacher.department,
      email: teacher.email,
      phone: teacher.phone,
      createdAt: teacher.created_at,
      updatedAt: teacher.updated_at,
    }));

    res.json(Result.successData(rows));
  } catch (error) {
    console.error('搜索教师失败:', error);
    res.json(Result.error('搜索失败'));
  }
};