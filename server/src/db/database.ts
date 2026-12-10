import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { Pool } from 'pg';
import { env } from '../config/env.js';

export type DbMode = 'postgres' | 'sqlite';

export interface DbClient {
  mode: DbMode;
  query<T extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }>;
  execRaw(sql: string): Promise<void>;
  close(): Promise<void>;
}

/**
 * Converts PostgreSQL-style $1, $2 placeholders to SQLite ? placeholders,
 * preserving parameter order even if a placeholder appears more than once.
 */
function toSqliteQuery(
  sql: string,
  params: unknown[] = [],
): { text: string; values: SQLInputValue[] } {
  const values: SQLInputValue[] = [];
  const text = sql.replace(/\$(\d+)/g, (_match, idxStr: string) => {
    const index = Number(idxStr) - 1;
    const raw = params[index];
    if (raw === undefined || raw === null) {
      values.push(null);
    } else if (typeof raw === 'boolean') {
      values.push(raw ? 1 : 0);
    } else if (typeof raw === 'object') {
      values.push(JSON.stringify(raw));
    } else {
      values.push(raw as SQLInputValue);
    }
    return '?';
  });
  return { text, values };
}

function createSqliteClient(dbPath: string): DbClient {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec('PRAGMA journal_mode = WAL;');

  return {
    mode: 'sqlite',
    async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const { text, values } = toSqliteQuery(sql, params);
      const stmt = sqlite.prepare(text);
      return stmt.all(...values) as unknown as T[];
    },
    async queryOne<T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = [],
    ): Promise<T | null> {
      const { text, values } = toSqliteQuery(sql, params);
      const stmt = sqlite.prepare(text);
      const row = stmt.get(...values) as unknown as T | undefined;
      return row ?? null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<{ rowCount: number }> {
      const { text, values } = toSqliteQuery(sql, params);
      const stmt = sqlite.prepare(text);
      const res = stmt.run(...values);
      return { rowCount: Number(res.changes ?? 0) };
    },
    async execRaw(sql: string): Promise<void> {
      sqlite.exec(sql);
    },
    async close(): Promise<void> {
      sqlite.close();
    },
  };
}

function createPostgresClient(connectionString: string): DbClient {
  const useSsl =
    !connectionString.includes('127.0.0.1') &&
    !connectionString.includes('localhost');

  const pool = new Pool({
    connectionString,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });

  return {
    mode: 'postgres',
    async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const result = await pool.query<T>(sql, params);
      return result.rows;
    },
    async queryOne<T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = [],
    ): Promise<T | null> {
      const result = await pool.query<T>(sql, params);
      return result.rows[0] ?? null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<{ rowCount: number }> {
      const result = await pool.query(sql, params);
      return { rowCount: result.rowCount ?? 0 };
    },
    async execRaw(sql: string): Promise<void> {
      await pool.query(sql);
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
}

let dbInstance: DbClient | null = null;

export async function initDatabase(): Promise<DbClient> {
  if (dbInstance) return dbInstance;

  if (env.databaseUrl) {
    try {
      const pgClient = createPostgresClient(env.databaseUrl);
      await pgClient.query('SELECT 1 AS ok');
      console.log('[db] Connected to PostgreSQL');
      dbInstance = pgClient;
      return dbInstance;
    } catch (err) {
      console.warn(
        '[db] PostgreSQL connection failed, falling back to embedded SQLite:',
        err instanceof Error ? err.message : err,
      );
    }
  }

  dbInstance = createSqliteClient(env.sqlitePath);
  console.log(`[db] Using embedded SQLite database at ${env.sqlitePath}`);
  return dbInstance;
}

export function getDb(): DbClient {
  if (!dbInstance) {
    throw new Error('Database has not been initialized yet. Call initDatabase() first.');
  }
  return dbInstance;
}
