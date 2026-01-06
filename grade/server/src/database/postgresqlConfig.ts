// ============================================
// PostgreSQL 数据库配置
// 从 Spring Boot application.yml 配置转换而来
// ============================================

import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from '../storage/database/shared/schema.js';

// 从环境变量获取配置
const {
  PGDATABASE_URL,
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_NAME = 'grade_management',
  DB_USERNAME = 'postgres',
  DB_PASSWORD = '344944',
  DB_POOL_MAX = '10',
  DB_POOL_MIN = '5',
  DB_CONNECTION_TIMEOUT = '30000',
  DB_IDLE_TIMEOUT = '600000',
  DB_MAX_LIFETIME = '1800000',
  DB_LOG_SQL = 'true',
} = process.env;

// 构建连接字符串（如果没有直接提供 PGDATABASE_URL）
const connectionString = PGDATABASE_URL ||
  `postgresql://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

// 创建 PostgreSQL 连接池配置（对应 Spring Boot 的 HikariCP）
const pool = new pg.Pool({
  connectionString,
  max: parseInt(DB_POOL_MAX),                // 对应 HikariCP maximum-pool-size
  min: parseInt(DB_POOL_MIN),                // 对应 HikariCP minimum-idle
  connectionTimeoutMillis: parseInt(DB_CONNECTION_TIMEOUT), // 对应 HikariCP connection-timeout
  idleTimeoutMillis: parseInt(DB_IDLE_TIMEOUT),          // 对应 HikariCP idle-timeout
  // maxLifetime is not available in node-postgres, using max in combination with other settings
});

// 创建 Drizzle ORM 实例（对应 Spring Boot 的 JPA/Hibernate）
export const db = drizzle(pool, { schema });

// 数据库连接日志（对应 Spring Boot 的 spring.jpa.show-sql）
if (DB_LOG_SQL === 'true') {
  pool.on('connect', () => {
    console.log('✓ PostgreSQL 连接已建立');
  });

  pool.on('error', (err) => {
    console.error('✗ PostgreSQL 连接错误:', err);
  });

  // 打印配置信息
  console.log('═════════════════════════════════════════');
  console.log('📊 PostgreSQL 数据库配置');
  console.log('═════════════════════════════════════════');
  console.log(`连接地址: ${DB_HOST}:${DB_PORT}`);
  console.log(`数据库名称: ${DB_NAME}`);
  console.log(`用户名: ${DB_USERNAME}`);
  console.log(`连接池最大连接数: ${DB_POOL_MAX}`);
  console.log(`连接池最小连接数: ${DB_POOL_MIN}`);
  console.log(`连接超时: ${DB_CONNECTION_TIMEOUT}ms`);
  console.log(`空闲超时: ${DB_IDLE_TIMEOUT}ms`);
  console.log(`最大生命周期: ${DB_MAX_LIFETIME}ms`);
  console.log(`SQL 日志: ${DB_LOG_SQL}`);
  console.log('═════════════════════════════════════════');
}

// 初始化数据库连接
export const initDatabase = async () => {
  try {
    // 测试连接
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log(`✓ 数据库连接成功，当前时间: ${result.rows[0].now}`);
    client.release();
  } catch (error) {
    console.error('✗ 数据库连接失败:', error);
    throw error;
  }
};

// 关闭数据库连接（用于优雅关闭）
export const closeDatabase = async () => {
  try {
    await pool.end();
    console.log('✓ 数据库连接已关闭');
  } catch (error) {
    console.error('✗ 关闭数据库连接失败:', error);
  }
};

export default db;