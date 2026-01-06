import { eq, like, or, and, SQL } from "drizzle-orm";
import { db } from "./index";
import {
  teachers,
  insertTeacherSchema,
  updateTeacherSchema,
} from "./shared/schema";
import type { Teacher, InsertTeacher, UpdateTeacher } from "./shared/schema";

export class TeacherManager {
  /**
   * 创建教师
   */
  async createTeacher(data: InsertTeacher): Promise<Teacher> {
    const validated = insertTeacherSchema.parse(data);
    const [teacher] = await db.insert(teachers).values(validated).returning();
    return teacher;
  }

  /**
   * 获取教师列表
   */
  async getTeachers(options: {
    skip?: number;
    limit?: number;
    filters?: Partial<
      Pick<Teacher, "teacher_id" | "name" | "department">
    >;
    search?: string;
  } = {}): Promise<Teacher[]> {
    const { skip = 0, limit = 100, filters = {}, search } = options;

    const conditions: SQL[] = [];

    // 精确过滤条件
    if (filters.teacher_id !== undefined) {
      conditions.push(eq(teachers.teacher_id, filters.teacher_id));
    }
    if (filters.name !== undefined) {
      conditions.push(eq(teachers.name, filters.name));
    }
    if (filters.department !== undefined) {
      conditions.push(eq(teachers.department, filters.department));
    }

    // 搜索条件（模糊匹配姓名或工号）
    if (search) {
      conditions.push(
        or(
          like(teachers.name, `%${search}%`),
          like(teachers.teacher_id, `%${search}%`)
        )!
      );
    }

    if (conditions.length > 0) {
      return db
        .select()
        .from(teachers)
        .where(and(...conditions))
        .limit(limit)
        .offset(skip)
        .orderBy(teachers.teacher_id);
    }

    return db.select().from(teachers).limit(limit).offset(skip).orderBy(teachers.teacher_id);
  }

  /**
   * 根据 ID 获取教师
   */
  async getTeacherById(teacher_id: string): Promise<Teacher | null> {
    const [teacher] = await db
      .select()
      .from(teachers)
      .where(eq(teachers.teacher_id, teacher_id));
    return teacher || null;
  }

  /**
   * 根据工号获取教师
   */
  async getTeacherByTeacherId(teacher_id: string): Promise<Teacher | null> {
    const [teacher] = await db
      .select()
      .from(teachers)
      .where(eq(teachers.teacher_id, teacher_id));
    return teacher || null;
  }

  /**
   * 更新教师
   */
  async updateTeacher(teacher_id: string, data: UpdateTeacher): Promise<Teacher | null> {
    const validated = updateTeacherSchema.parse(data);
    const [teacher] = await db
      .update(teachers)
      .set({ ...validated })
      .where(eq(teachers.teacher_id, teacher_id))
      .returning();
    return teacher || null;
  }

  /**
   * 删除教师
   */
  async deleteTeacher(teacher_id: string): Promise<boolean> {
    const result = await db.delete(teachers).where(eq(teachers.teacher_id, teacher_id));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 获取教师选项（用于下拉选择）
   */
  async getTeacherOptions(): Promise<
    { teacher_id: string; name: string; teacher_id_field: string }[]
  > {
    return db
      .select({
        teacher_id: teachers.teacher_id,
        name: teachers.name,
        teacher_id_field: teachers.teacher_id,
      })
      .from(teachers)
      .orderBy(teachers.teacher_id);
  }
}

export const teacherManager = new TeacherManager();