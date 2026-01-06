import app from './app.js';
import { initDatabase } from './database/postgresqlConfig.js';

const PORT = process.env.PORT || 8080;

// 启动服务器并初始化数据库
const startServer = async () => {
  try {
    // 初始化数据库连接
    await initDatabase();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log('=========================================');
      console.log('  🚀 成绩管理系统后端服务已启动');
      console.log('=========================================');
      console.log(`  📍 服务器地址: http://localhost:${PORT}`);
      console.log(`  📚 API 基础路径: http://localhost:${PORT}/api`);
      console.log(`  ❤️  健康检查: http://localhost:${PORT}/health`);
      console.log('=========================================');
      console.log('  可用 API 端点:');
      console.log('    - 学生: /api/students');
      console.log('    - 教师: /api/teachers');
      console.log('    - 课程: /api/courses');
      console.log('    - 成绩: /api/grades');
      console.log('=========================================');
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

startServer();