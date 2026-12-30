import { Pool, type QueryResultRow } from 'pg';
import { error as logError } from 'node:console';
import process from 'node:process';
import { NextResponse } from 'next/server';

const connectionPoolLimit = 5;
const connectionTimeoutMs = 5_000;
const localDatabaseHosts = new Set(['127.0.0.1', '::1', 'localhost']);

interface DatabaseStatusRow extends QueryResultRow {
  version: string;
  max_connections: number;
  open_connections: number;
}

const globalPostgres = globalThis as typeof globalThis & {
  postgresPool?: Pool;
};

function getPoolConfig() {
  const connectionString = process.env.DATABASE_URL?.trim();
  const host = process.env.POSTGRES_HOST ?? '127.0.0.1';
  const databaseUrlHost = connectionString
    ? new globalThis.URL(connectionString).hostname
    : host;
  const sslOverride = process.env.DATABASE_SSL?.toLowerCase();
  const ssl =
    sslOverride === 'true'
      ? true
      : sslOverride === 'false'
        ? false
        : !localDatabaseHosts.has(databaseUrlHost);

  if (connectionString) {
    return { connectionString, ssl };
  }

  const user = process.env.POSTGRES_USER;
  const password = process.env.POSTGRES_PASSWORD;
  const database = process.env.POSTGRES_DB;

  if (!user || !password || !database) {
    throw new Error(
      'Configure DATABASE_URL or POSTGRES_USER, POSTGRES_PASSWORD, and POSTGRES_DB.'
    );
  }

  return {
    host,
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    user,
    password,
    database,
    ssl,
  };
}

function getPool(): Pool {
  if (!globalPostgres.postgresPool) {
    const pool = new Pool({
      ...getPoolConfig(),
      max: connectionPoolLimit,
      connectionTimeoutMillis: connectionTimeoutMs,
    });

    pool.on('error', (error: Error) => {
      logError('Unexpected PostgreSQL connection error:', error.message);
    });

    globalPostgres.postgresPool = pool;
  }

  return globalPostgres.postgresPool;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(): Promise<NextResponse> {
  try {
    const result = await getPool().query<DatabaseStatusRow>(`
      SELECT
        version() AS version,
        current_setting('max_connections')::integer AS max_connections,
        (
          SELECT count(*)::integer
          FROM pg_stat_activity
          WHERE datname = current_database()
        ) AS open_connections
    `);

    const database = result.rows[0];

    return NextResponse.json(
      {
        currentDateTime: new Date().toISOString(),
        database: {
          version: database.version,
          maxConnections: database.max_connections,
          openConnections: database.open_connections,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    logError('Failed to read PostgreSQL status:', error);

    return NextResponse.json(
      { error: 'Database status is unavailable.' },
      { status: 503 }
    );
  }
}
