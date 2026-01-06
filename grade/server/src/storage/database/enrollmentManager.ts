import { Pool } from 'pg';

// 从环境变量获取数据库连接信息
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'grade_management',
  password: process.env.DB_PASSWORD || '344944',
  port: parseInt(process.env.DB_PORT || '5432'),
});

// 获取学生选课记录
export const getEnrollmentsByStudent = async (studentId: string) => {
  try {
    const query = 'SELECT * FROM enrollments WHERE student_id = $1';
    const result = await pool.query(query, [studentId]);
    return result.rows;
  } catch (error) {
    console.error('查询学生选课记录失败:', error);
    throw error;
  }
};

// 获取课程详情通过课程ID列表
export const getCoursesByIds = async (courseIds: string[]) => {
  try {
    if (!courseIds || courseIds.length === 0) return [];
    
    const placeholders = courseIds.map((_, index) => `$${index + 1}`).join(',');
    const query = `SELECT * FROM courses WHERE course_id IN (${placeholders})`;
    const result = await pool.query(query, courseIds);
    return result.rows;
  } catch (error) {
    console.error('查询课程详情失败:', error);
    throw error;
  }
};

// 学生选课
export const enrollCourse = async (studentId: string, courseId: string) => {
  try {
    const query = 'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2)';
    await pool.query(query, [studentId, courseId]);
    return true;
  } catch (error) {
    console.error('选课失败:', error);
    throw error;
  }
};

// 学生退课
export const dropCourse = async (studentId: string, courseId: string) => {
  try {
    const query = 'DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2';
    const result = await pool.query(query, [studentId, courseId]);
    return result.rowCount !== null && result.rowCount > 0;
  } catch (error) {
    console.error('退课失败:', error);
    throw error;
  }
};