import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

// Trên Vercel, mỗi function instance chạy song song giữ 1 pool riêng (biến global
// chỉ tái dùng được trong các lần gọi "warm" của CÙNG 1 instance). Nhiều instance
// cùng lúc × max=10 dễ vượt giới hạn connection của Postgres. Cloud Run/local chạy
// 1 tiến trình sống liên tục nên vẫn dùng max=10 như cũ.
const POOL_MAX = process.env['VERCEL'] ? 3 : 10;

// Neon/Supabase (dùng trên Vercel) bắt buộc kết nối SSL; Cloud SQL qua Cloud Run
// thường đi qua proxy nội bộ nên không cần và không nên bật SSL ở đây.
const SSL_OPTION = process.env['VERCEL'] ? { rejectUnauthorized: false } : undefined;

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: POOL_MAX,
      connectionTimeoutMillis: 15000,
      ssl: SSL_OPTION,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
