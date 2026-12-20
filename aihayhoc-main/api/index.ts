// Vercel serverless entry point: chạy đúng Express app (có toàn bộ route /api/*)
// mà KHÔNG gọi app.listen() — Vercel tự quản lý vòng đời request/response,
// chỉ cần export app ra làm handler là đủ.
import { app } from '../src/app.ts';

export default app;
