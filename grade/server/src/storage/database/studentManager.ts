import { eq, like, and, SQL, sql } from "drizzle-orm";
import { db } from "./index";
import {
  students,
  insertStudentSchema,
  updateStudentSchema,
} from "./shared/schema";
import type { Student, InsertStudent, UpdateStudent } from "./shared/schema";

export class StudentManager {
  /**
   * 创建学生
   */
  async createStudent(data: InsertStudent): Promise<Student> {
    const validated = insertStudentSchema.parse(data);
    const [student] = await db.insert(students).values(validated).returning();
    return student;
  }

  /**
   * 获取学生列表（支持分页和筛选）
   */
  async getStudents(options: {
    page?: number;
    pageSize?: number;
    name?: string;
    gender?: string;
  } = {}): Promise<{ rows: Student[]; total: number }> {
    const {
      page = 1,
      pageSize = 10,
      name,
      gender,
    } = options;

    const conditions: SQL[] = [];

    // 模糊匹配姓名
    if (name) {
      conditions.push(like(students.name, `%${name}%`));
    }

    // 精确匹配性别
    if (gender) {
      conditions.push(eq(students.gender, gender));
    }

    // 查询总数
    let total = 0;
    if (conditions.length > 0) {
      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(students)
        .where(and(...conditions));
      total = countResult.count;
    } else {
      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(students);
      total = countResult.count;
    }

    // 查询分页数据
    let rows: Student[] = [];
    if (conditions.length > 0) {
      rows = await db
        .select()
        .from(students)
        .where(and(...conditions))
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .orderBy(students.student_id);
    } else {
      rows = await db
        .select()
        .from(students)
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .orderBy(students.student_id);
    }

    return { rows, total };
  }

  /**
   * 根据学号获取学生
   */
  async getStudentById(student_id: string): Promise<Student | null> {
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.student_id, student_id));
    return student || null;
  }

  /**
   * 更新学生
   */
  async updateStudent(student_id: string, data: UpdateStudent): Promise<Student | null> {
    const validated = updateStudentSchema.parse(data);
    const [student] = await db
      .update(students)
      .set(validated)
      .where(eq(students.student_id, student_id))
      .returning();
    return student || null;
  }

  /**
   * 删除学生
   */
  async deleteStudent(student_id: string): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.student_id, student_id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const studentManager = new StudentManager();