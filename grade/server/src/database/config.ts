// 简单的内存数据存储
let students: any[] = [];
let teachers: any[] = [];
let courses: any[] = [];
let grades: any[] = [];

let studentIdCounter = 1;
let teacherIdCounter = 1;
let courseIdCounter = 1;
let gradeIdCounter = 1;

export const initDatabase = () => {
  console.log('✓ 内存数据库初始化完成');
  
  // 添加一些测试数据
  if (teachers.length === 0) {
    teachers.push({ id: 1, name: '张老师', teacher_id: 'T001', department: '计算机系', email: 'zhang@example.com', phone: '13800138001' });
    teachers.push({ id: 2, name: '李老师', teacher_id: 'T002', department: '数学系', email: 'li@example.com', phone: '13800138002' });
    teacherIdCounter = 3;
  }
  
  if (students.length === 0) {
    students.push({ id: 1, name: '张三', student_id: '2024001', class_name: '计算机1班', email: 'zhangsan@example.com', phone: '13900139001' });
    students.push({ id: 2, name: '李四', student_id: '2024002', class_name: '计算机1班', email: 'lisi@example.com', phone: '13900139002' });
    students.push({ id: 3, name: '王五', student_id: '2024003', class_name: '计算机2班', email: 'wangwu@example.com', phone: '13900139003' });
    studentIdCounter = 4;
  }
  
  if (courses.length === 0) {
    courses.push({ id: 1, name: '数据结构', code: 'CS101', credit: 4.0, teacher_id: 1 });
    courses.push({ id: 2, name: '高等数学', code: 'MA101', credit: 5.0, teacher_id: 2 });
    courseIdCounter = 3;
  }
  
  if (grades.length === 0) {
    grades.push({ id: 1, student_id: 1, course_id: 1, usual_score: 85, midterm_score: 88, final_score: 90, total_score: 87.9, grade_level: 'B', semester: '2024-1' });
    grades.push({ id: 2, student_id: 1, course_id: 2, usual_score: 90, midterm_score: 92, final_score: 88, total_score: 89.8, grade_level: 'B', semester: '2024-1' });
    grades.push({ id: 3, student_id: 2, course_id: 1, usual_score: 78, midterm_score: 82, final_score: 80, total_score: 80.0, grade_level: 'B', semester: '2024-1' });
    gradeIdCounter = 4;
  }
};

// 学生操作
export const studentDb = {
  all: () => students,
  get: (id: number) => students.find(s => s.id === id),
  run: (data: any) => {
    const newId = studentIdCounter++;
    const newStudent = { id: newId, ...data };
    students.push(newStudent);
    return { lastInsertRowid: newId, changes: 1 };
  },
  update: (id: number, data: any) => {
    const index = students.findIndex(s => s.id === id);
    if (index === -1) return { changes: 0 };
    students[index] = { ...students[index], ...data };
    return { changes: 1 };
  },
  delete: (id: number) => {
    const index = students.findIndex(s => s.id === id);
    if (index === -1) return { changes: 0 };
    students.splice(index, 1);
    return { changes: 1 };
  },
  search: (name: string) => students.filter(s => s.name.includes(name))
};

// 教师操作
export const teacherDb = {
  all: () => teachers,
  get: (id: number) => teachers.find(t => t.id === id),
  run: (data: any) => {
    const newId = teacherIdCounter++;
    const newTeacher = { id: newId, ...data };
    teachers.push(newTeacher);
    return { lastInsertRowid: newId, changes: 1 };
  },
  update: (id: number, data: any) => {
    const index = teachers.findIndex(t => t.id === id);
    if (index === -1) return { changes: 0 };
    teachers[index] = { ...teachers[index], ...data };
    return { changes: 1 };
  },
  delete: (id: number) => {
    const index = teachers.findIndex(t => t.id === id);
    if (index === -1) return { changes: 0 };
    teachers.splice(index, 1);
    return { changes: 1 };
  }
};

// 课程操作
export const courseDb = {
  all: () => courses.map(c => {
    const teacher = teachers.find(t => t.id === c.teacher_id);
    return { ...c, teacher_name: teacher ? teacher.name : null };
  }),
  get: (id: number) => {
    const course = courses.find(c => c.id === id);
    if (!course) return null;
    const teacher = teachers.find(t => t.id === course.teacher_id);
    return { ...course, teacher_name: teacher ? teacher.name : null };
  },
  run: (data: any) => {
    const newId = courseIdCounter++;
    const newCourse = { id: newId, ...data };
    courses.push(newCourse);
    return { lastInsertRowid: newId, changes: 1 };
  },
  update: (id: number, data: any) => {
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) return { changes: 0 };
    courses[index] = { ...courses[index], ...data };
    return { changes: 1 };
  },
  delete: (id: number) => {
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) return { changes: 0 };
    courses.splice(index, 1);
    return { changes: 1 };
  }
};

// 成绩操作
export const gradeDb = {
  all: () => grades.map(g => {
    const student = students.find(s => s.id === g.student_id);
    const course = courses.find(c => c.id === g.course_id);
    return {
      ...g,
      student_name: student ? student.name : null,
      student_number: student ? student.student_id : null,
      course_name: course ? course.name : null,
      course_code: course ? course.code : null
    };
  }),
  get: (id: number) => {
    const grade = grades.find(g => g.id === id);
    if (!grade) return null;
    const student = students.find(s => s.id === grade.student_id);
    const course = courses.find(c => c.id === grade.course_id);
    return {
      ...grade,
      student_name: student ? student.name : null,
      student_number: student ? student.student_id : null,
      course_name: course ? course.name : null,
      course_code: course ? course.code : null
    };
  },
  run: (data: any) => {
    const newId = gradeIdCounter++;
    const newGrade = { id: newId, ...data };
    grades.push(newGrade);
    return { lastInsertRowid: newId, changes: 1 };
  },
  update: (id: number, data: any) => {
    const index = grades.findIndex(g => g.id === id);
    if (index === -1) return { changes: 0 };
    grades[index] = { ...grades[index], ...data };
    return { changes: 1 };
  },
  delete: (id: number) => {
    const index = grades.findIndex(g => g.id === id);
    if (index === -1) return { changes: 0 };
    grades.splice(index, 1);
    return { changes: 1 };
  }
};

export default {
  students: studentDb,
  teachers: teacherDb,
  courses: courseDb,
  grades: gradeDb
};
