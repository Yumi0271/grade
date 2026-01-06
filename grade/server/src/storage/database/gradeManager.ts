import { eq, and, SQL } from "drizzle-orm";
import { db } from "./index";
import {
  enrollments,
  students,
  courses,
  insertEnrollmentSchema,
  updateEnrollmentSchema,
} from "./shared/schema";
import type { Enrollment, InsertEnrollment, UpdateEnrollment } from "./shared/schema";

export class GradeManager {
  /**
   * 创建成绩
   */
  async createGrade(data: InsertEnrollment): Promise<Enrollment> {
    const validated = insertEnrollmentSchema.parse(data);

    const [grade] = await db
      .insert(enrollments)
      .values({
        ...validated,
      })
      .returning();
    return grade;
  }

  /**
   * 获取成绩列表（带学生和课程信息）
   */
  async getGrades(options: {
    skip?: number;
    limit?: number;
    filters?: Partial<
      Pick<Enrollment, "student_id" | "course_id">
    >;
  } = {}): Promise<any[]> {
    const { skip = 0, limit = 100, filters = {} } = options;

    const conditions: SQL[] = [];

    if (filters.student_id !== undefined) {
      conditions.push(eq(enrollments.student_id, filters.student_id));
    }
    if (filters.course_id !== undefined) {
      conditions.push(eq(enrollments.course_id, filters.course_id));
    }

    const query = db
      .select({
        student_id: enrollments.student_id,
        course_id: enrollments.course_id,
        grade: enrollments.grade,
        student_name: students.name,
        student_number: students.student_id,
        course_name: courses.course_name,
        teacher_id: courses.teacher_id,
        course_code: courses.course_id,
      })
      .from(enrollments)
      .leftJoin(students, eq(enrollments.student_id, students.student_id))
      .leftJoin(courses, eq(enrollments.course_id, courses.course_id));

    if (conditions.length > 0) {
      return query.where(and(...conditions)).limit(limit).offset(skip).orderBy(enrollments.student_id);
    }

    return query.limit(limit).offset(skip).orderBy(enrollments.student_id);
  }

  /**
   * 根据 ID 获取成绩
   */
  async getGradeById(id: number): Promise<any | null> {
    // enrollments表没有自增ID，使用student_id和course_id作为复合标识
    // 这里假设是查询特定学生特定课程的成绩
    console.error("enrollments表没有自增ID，请使用student_id和course_id查询");
    return null;
  }

  /**
   * 根据学生ID和课程ID获取成绩
   */
  async getGradeByStudentAndCourse(student_id: string, course_id: string): Promise<any | null> {
    const [grade] = await db
      .select({
        student_id: enrollments.student_id,
        course_id: enrollments.course_id,
        grade: enrollments.grade,
        student_name: students.name,
        student_number: students.student_id,
        course_name: courses.course_name,
        teacher_id: courses.teacher_id,
        course_code: courses.course_id,
      })
      .from(enrollments)
      .leftJoin(students, eq(enrollments.student_id, students.student_id))
      .leftJoin(courses, eq(enrollments.course_id, courses.course_id))
      .where(and(eq(enrollments.student_id, student_id), eq(enrollments.course_id, course_id)));
    return grade || null;
  }

  /**
   * 更新成绩
   */
  async updateGrade(student_id: string, course_id: string, data: UpdateEnrollment): Promise<Enrollment | null> {
    const validated = updateEnrollmentSchema.parse(data);

    const [grade] = await db
      .update(enrollments)
      .set({ ...validated })
      .where(and(eq(enrollments.student_id, student_id), eq(enrollments.course_id, course_id)))
      .returning();
    return grade || null;
  }

  /**
   * 删除成绩
   */
  async deleteGrade(student_id: string, course_id: string): Promise<boolean> {
    const result = await db.delete(enrollments).where(and(eq(enrollments.student_id, student_id), eq(enrollments.course_id, course_id)));
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * 根据学生 ID 获取成绩列表
   */
  async getGradesByStudentId(student_id: string): Promise<any[]> {
    try {
      console.log('开始查询学生选课记录，学生ID:', student_id); // 添加调试日志
      
      // 首先获取学生的选课记录
      const enrollmentsResult = await db
        .select({
          student_id: enrollments.student_id,
          course_id: enrollments.course_id,
          grade_value: enrollments.grade,
        })
        .from(enrollments)
        .where(eq(enrollments.student_id, student_id));
      
      console.log('选课记录查询结果:', enrollmentsResult); // 添加调试日志
      
      // 如果没有选课记录，直接返回空数组
      if (!enrollmentsResult || enrollmentsResult.length === 0) {
        console.log('该学生没有选课记录'); // 添加调试日志
        return [];
      }
      
      // 获取课程信息
      const courseIds = enrollmentsResult.map(e => e.course_id);
      console.log('课程ID列表:', courseIds); // 添加调试日志
      
      const coursesResult = await db
        .select({
          course_id: courses.course_id,
          course_name: courses.course_name,
          teacher_id: courses.teacher_id,
        })
        .from(courses)
        .where(inArray(courses.course_id, courseIds));
      
      console.log('课程信息查询结果:', coursesResult); // 添加调试日志
      
      // 将课程信息与成绩信息合并
      const courseMap = new Map();
      coursesResult.forEach(course => {
        courseMap.set(course.course_id, course);
      });
      
      // 合并结果
      const result = enrollmentsResult.map(enrollment => {
        const courseInfo = courseMap.get(enrollment.course_id) || {};
        return {
          student_id: enrollment.student_id,
          course_id: enrollment.course_id,
          grade_value: enrollment.grade_value,
          course_name: courseInfo.course_name || '未知课程',
          teacher_id: courseInfo.teacher_id || '未知教师',
        };
      });
      
      console.log('最终结果:', result); // 添加调试日志
      return result;
    } catch (error) {
      console.error('查询学生成绩失败:', error);
      throw error;
    }
  }

  /**
   * 根据课程 ID 获取成绩列表
   */
  async getGradesByCourseId(course_id: string): Promise<any[]> {
    return this.getGrades({
      filters: { course_id },
    });
  }
}

export const gradeManager = new GradeManager();