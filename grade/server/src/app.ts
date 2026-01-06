import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import routes from './routes/index.js';

const app: Express = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 健康检查
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', message: 'Grade Management API is running', database: 'PostgreSQL' });
});

// API 路由（添加 /api 前缀以匹配前端请求）
app.use('/api', routes);

// 404 处理
app.use((req: Request, res: Response) => {
    res.status(404).json({ error: '路由不存在' });
});

// 错误处理
app.use((err: Error, req: Request, res: Response, next: any) => {
    console.error('未处理的错误:', err);
    res.status(500).json({ error: '服务器内部错误' });
});

export default app;