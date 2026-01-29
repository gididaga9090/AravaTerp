import { Pool, PoolConfig, QueryResult } from 'pg';

// Global type declaration for HMR/Dev handling
declare global {
  var _postgresPool: Pool | undefined;
}

const dbConfig: PoolConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  max: 20, // Connection pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Singleton Pattern: Prevent multiple pools during Hot Module Replacement (HMR)
let pool: Pool;

if (process.env.NODE_ENV === 'production') {
  pool = new Pool(dbConfig);
} else {
  if (!globalThis._postgresPool) {
    globalThis._postgresPool = new Pool(dbConfig);
  }
  pool = globalThis._postgresPool;
}

export const query = async <T extends any = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> => {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DB] executed query`, { text, duration, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.error('[DB] Error executing query', { text, error });
    throw error;
  }
};

// Safe wrapper for server-side operations with try-catch
export const safeDbOperation = async <T>(operation: () => Promise<T>): Promise<T | null> => {
  try {
    return await operation();
  } catch (err) {
    console.error('Database Operation Failed:', err);
    return null;
  }
};

export default pool;