import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  char,
  varchar,
  timestamp,
  integer,
  decimal,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ==================== 学生表 ====================
export const students = pgTable(
  "students",
  {
    // 匹配现有数据库结构，student_id作为主键
    student_id: char("student_id", { length: 10 }).primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    gender: char("gender", { length: 1 }).notNull(),
  },
  (table) => ({
    nameIdx: index("students_name_idx").on(table.name),
    genderIdx: index("students_gender_idx").on(table.gender),
  })
);

// ==================== 教师表 ====================
export const teachers = pgTable(
  "teachers",
  {
    // 匹配现有数据库结构，teacher_id作为主键
    teacher_id: char("teacher_id", { length: 7 }).primaryKey(),
    name: varchar("name", { length: 50 }).notNull(),
    gender: char("gender", { length: 1 }),
    title: varchar("title", { length: 30 }),
  },
  (table) => ({
    nameIdx: index("teachers_name_idx").on(table.name),
  })
);

// ==================== 课程表 ====================
export const courses = pgTable(
  "courses",
  {
    // 匹配现有数据库结构，course_id作为主键
    course_id: char("course_id", { length: 8 }).primaryKey(),
    course_name: varchar("course_name", { length: 100 }).notNull(),
    // course_type: 1=公共必修课, 2=学科基础课, 3=专业核心课, 4=专业选修课, 5=公共选修课
    course_type: integer("course_type").notNull(),
    // status: 1=开课中, 0=已结课
    status: integer("status").notNull(),
    teacher_id: char("teacher_id", { length: 7 }),
  },
  (table) => ({
    courseNameIdx: index("courses_course_name_idx").on(table.course_name),
    teacherIdIdx: index("courses_teacher_id_idx").on(table.teacher_id),
    statusIdx: index("courses_status_idx").on(table.status),
  })
);

// ==================== 选课记录表 ====================
export const enrollments = pgTable(
  "enrollments",
  {
    // 匹配现有数据库结构，使用复合主键
    student_id: char("student_id", { length: 10 })
      .notNull()
      .references(() => students.student_id),
    course_id: char("course_id", { length: 8 })
      .notNull()
      .references(() => courses.course_id),
    grade: decimal("grade", { precision: 5, scale: 2 }),
  },
  (table) => ({
    pk: index("enrollments_pk_idx").on(table.student_id, table.course_id),
    studentCourseIdx: index("enrollments_student_course_idx").on(table.student_id, table.course_id),
  })
);

// ==================== Zod Schemas ====================

// 学生 Schema
export const insertStudentSchema = createInsertSchema(students).pick({
  student_id: true,
  name: true,
  gender: true,
});

export const updateStudentSchema = createInsertSchema(students)
  .pick({
    name: true,
    gender: true,
  })
  .partial();

// 教师 Schema
export const insertTeacherSchema = createInsertSchema(teachers).pick({
  teacher_id: true,
  name: true,
  gender: true,
  title: true,
});

export const updateTeacherSchema = createInsertSchema(teachers)
  .pick({
    name: true,
    gender: true,
    title: true,
  })
  .partial();

// 课程 Schema
export const insertCourseSchema = createInsertSchema(courses).pick({
  course_id: true,
  course_name: true,
  course_type: true,
  status: true,
  teacher_id: true,
});

export const updateCourseSchema = createInsertSchema(courses)
  .pick({
    course_name: true,
    course_type: true,
    status: true,
    teacher_id: true,
  })
  .partial();

// 选课 Schema
export const insertEnrollmentSchema = createInsertSchema(enrollments).pick({
  student_id: true,
  course_id: true,
  grade: true,
});

export const updateEnrollmentSchema = createInsertSchema(enrollments)
  .pick({
    grade: true,
  })
  .partial();

// ==================== TypeScript Types ====================
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type UpdateStudent = z.infer<typeof updateStudentSchema>;

export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type UpdateTeacher = z.infer<typeof updateTeacherSchema>;

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type UpdateCourse = z.infer<typeof updateCourseSchema>;

export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type UpdateEnrollment = z.infer<typeof updateEnrollmentSchema>;

// ==================== 成绩计算函数 ====================
export const calculateGrade = (
  usual_score: number,
  midterm_score: number,
  final_score: number
): { total_score: number; grade_level: string } => {
  // 计算总分（平时30% + 期中30% + 期末40%）
  const total_score = usual_score * 0.3 + midterm_score * 0.3 + final_score * 0.4;

  // 根据总分计算等级
  let grade_level: string;
  if (total_score >= 90) {
    grade_level = "A";
  } else if (total_score >= 80) {
    grade_level = "B";
  } else if (total_score >= 70) {
    grade_level = "C";
  } else if (total_score >= 60) {
    grade_level = "D";
  } else {
    grade_level = "F";
  }

  return { total_score, grade_level };
};