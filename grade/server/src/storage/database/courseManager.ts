import { eq, and, SQL, inArray } from "drizzle-orm";
import { db } from "./index";
import {
  courses,
  teachers,
  insertCourseSchema,
  updateCourseSchema,
} from "./shared/schema";
import type { Course, InsertCourse, UpdateCourse } from "./shared/schema";

export class CourseManager {
  /**
   * 创建课程
   */
  async createCourse(data: InsertCourse): Promise<Course> {
    const validated = insertCourseSchema.parse(data);
    const [course] = await db.insert(courses).values(validated).returning();
    return course;
  }

  /**
   * 获取课程列表（带教师名称）
   */
  async getCourses(options: {
    skip?: number;
    limit?: number;
    filters?: Partial<Pick<Course, "course_id" | "course_name" | "teacher_id">>;
  } = {}): Promise<any[]> {
    const { skip = 0, limit = 100, filters = {} } = options;

    const conditions: SQL[] = [];

    if (filters.course_id !== undefined) {
      conditions.push(eq(courses.course_id, filters.course_id));
    }
    if (filters.course_name !== undefined) {
      conditions.push(eq(courses.course_name, filters.course_name));
    }
    if (filters.teacher_id !== undefined) {
      conditions.push(eq(courses.teacher_id, filters.teacher_id));
    }

    const query = db
      .select({
        course_id: courses.course_id,
        course_name: courses.course_name,
        course_type: courses.course_type,
        status: courses.status,
        teacher_id: courses.teacher_id,
        created_at: courses.course_id, // courses表没有时间字段，这里使用course_id作为标识
        updated_at: courses.course_id,
      })
      .from(courses)
      .leftJoin(teachers, eq(courses.teacher_id, teachers.teacher_id));

    if (conditions.length > 0) {
      return query.where(and(...conditions)).limit(limit).offset(skip).orderBy(courses.course_id);
    }

    return query.limit(limit).offset(skip).orderBy(courses.course_id);
  }

  /**
   * 根据 ID 获取课程
   */
  async getCourseById(course_id: string): Promise<any | null> {
    const [course] = await db
      .select({
        course_id: courses.course_id,
        course_name: courses.course_name,
        course_type: courses.course_type,
        status: courses.status,
        teacher_id: courses.teacher_id,
        created_at: courses.course_id, // courses表没有时间字段
        updated_at: courses.course_id,
      })
      .from(courses)
      .leftJoin(teachers, eq(courses.teacher_id, teachers.teacher_id))
      .where(eq(courses.course_id, course_id));
    return course || null;
  }

  /**
   * 根据课程ID列表获取课程
   */
  async getCoursesByIds(courseIds: string[]): Promise<any[]> {
    if (!courseIds || courseIds.length === 0) {
      return [];
    }

    const query = db
      .select({
        course_id: courses.course_id,
        course_name: courses.course_name,
        course_type: courses.course_type,
        status: courses.status,
        teacher_id: courses.teacher_id,
        created_at: courses.course_id, // courses表没有时间字段
        updated_at: courses.course_id,
      })
      .from(courses)
      .leftJoin(teachers, eq(courses.teacher_id, teachers.teacher_id))
      .where(inArray(courses.course_id, courseIds));

    return query;
  }

  /**
   * 更新课程
   */
  async updateCourse(course_id: string, data: UpdateCourse): Promise<Course | null> {
    const validated = updateCourseSchema.parse(data);
    const [course] = await db
      .update(courses)
      .set({ ...validated })
      .where(eq(courses.course_id, course_id))
      .returning();
    return course || null;
  }

  /**
   * 删除课程
   */
  async deleteCourse(course_id: string): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.course_id, course_id));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 获取课程选项（用于下拉选择）
   */
  async getCourseOptions(): Promise<
    { course_id: string; course_name: string; course_code: string }[]
  > {
    return db
      .select({
        course_id: courses.course_id,
        course_name: courses.course_name,
        course_code: courses.course_id,
      })
      .from(courses)
      .orderBy(courses.course_id);
  }
}

export const courseManager = new CourseManager();